import json
import os
import re
import threading
import time
from pathlib import Path

from flask import Flask, jsonify, request
from flask_cors import CORS
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
from transformers.utils import is_accelerate_available

try:
    import bitsandbytes as _bnb  # noqa: F401
    BNB_AVAILABLE = True
except Exception:
    BNB_AVAILABLE = False

BASE_DIR = Path(__file__).resolve().parent
MANIFEST_PATH = BASE_DIR / "models" / "models.json"
DEFAULT_MAX_NEW_TOKENS = int(os.getenv("DEFAULT_MAX_NEW_TOKENS", "128"))
MAX_NEW_TOKENS_CAP = int(os.getenv("MAX_NEW_TOKENS_CAP", "512"))
DEFAULT_MAX_TIME = float(os.getenv("DEFAULT_MAX_TIME", "90"))

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

MODEL_STATE = {
    "model": None,
    "tokenizer": None,
    "model_id": None,
    "model_info": None
}
MODEL_LOCK = threading.Lock()


def load_manifest():
    if not MANIFEST_PATH.exists():
        return []

    with MANIFEST_PATH.open("r", encoding="utf-8") as file_handle:
        data = json.load(file_handle)

    return data.get("models", [])


def find_model(model_id):
    for model in load_manifest():
        if model.get("id") == model_id:
            return model
    return None


def resolve_model_path(model_info):
    location = model_info.get("location")
    if location:
        return Path(location)

    model_path = model_info.get("path")
    if model_path:
        return (BASE_DIR / model_path).resolve()

    model_file = model_info.get("file")
    if model_file:
        return (BASE_DIR / "models" / model_file).resolve()

    return (BASE_DIR / "models").resolve()


def build_prompt(history, message, tokenizer, weeks=None):
    messages = []

    if not is_show_thinking():
        messages.append({
            "role": "system",
            "content": "Jawab singkat dan langsung. Jangan tampilkan proses berpikir atau analisis."
        })

    if weeks:
        weeks_text = ", ".join(str(week) for week in weeks)
        messages.append({
            "role": "system",
            "content": f"Konteks: Minggu yang dipilih: {weeks_text}."
        })

    for item in history or []:
        role = item.get("role")
        content = item.get("content")
        if not role or content is None:
            continue
        if role not in {"user", "assistant", "system"}:
            continue
        messages.append({"role": role, "content": content})

    messages.append({"role": "user", "content": message})

    if hasattr(tokenizer, "apply_chat_template"):
        try:
            return tokenizer.apply_chat_template(
                messages,
                tokenize=False,
                add_generation_prompt=True
            )
        except Exception:
            pass

    prompt_lines = []
    for item in messages:
        prompt_lines.append(f"{item['role'].capitalize()}: {item['content']}")
    prompt_lines.append("Assistant:")
    return "\n".join(prompt_lines)


def get_model_device(model):
    try:
        return next(model.parameters()).device
    except StopIteration:
        return torch.device("cpu")

def ensure_tokenizer_compatibility(model, tokenizer):
    embedding = model.get_input_embeddings()
    if embedding is None:
        return

    current_size = embedding.num_embeddings
    tokenizer_size = len(tokenizer)
    if tokenizer_size > current_size:
        app.logger.warning(
            "Tokenizer vocab (%d) lebih besar dari model (%d). Menyesuaikan embedding.",
            tokenizer_size,
            current_size
        )
        model.resize_token_embeddings(tokenizer_size)


def strip_reasoning(text):
    if not text:
        return text
    cleaned = re.sub(r"<think>.*?</think>", "", text, flags=re.DOTALL | re.IGNORECASE)
    cleaned = re.sub(r"</?think>", "", cleaned, flags=re.IGNORECASE)
    lines = cleaned.splitlines()
    filtered = []
    skip_block = False
    for line in lines:
        if re.match(
            r"^\s*(thinking process|analysis|reasoning|chain of thought|cot|langkah|pertimbangan)\b",
            line,
            flags=re.IGNORECASE
        ):
            skip_block = True
            continue
        if skip_block:
            if re.match(r"^\s*(final|jawaban|answer|response)\b", line, flags=re.IGNORECASE):
                skip_block = False
                filtered.append(line)
            continue
        filtered.append(line)
    return "\n".join(filtered).strip()


def strip_before_think_end(text):
    if not text:
        return text
    match = re.search(r"</think>", text, flags=re.IGNORECASE)
    if not match:
        return text
    return text[match.end():].lstrip()


def extract_assistant_reply(text):
    if not text:
        return text
    lowered = text.lower()
    markers = [
        "final:",
        "jawaban:",
        "answer:",
        "response:",
        "assistant:",
        "assistant"
    ]
    last_index = -1
    last_len = 0
    for marker in markers:
        idx = lowered.rfind(marker)
        if idx > last_index:
            last_index = idx
            last_len = len(marker)
    if last_index != -1:
        return text[last_index + last_len:].lstrip(" \n:-").strip()
    return text.strip()


def parse_bool(value, default=False):
    if value is None:
        return default
    if isinstance(value, bool):
        return value
    if isinstance(value, str):
        return value.strip().lower() in {"1", "true", "yes", "y"}
    return bool(value)


def is_show_thinking():
    return parse_bool(os.getenv("SHOW_THINKING", "1"), default=False)


def parse_torch_dtype(value, default):
    if value is None:
        return default
    if isinstance(value, torch.dtype):
        return value
    text = str(value).strip().lower()
    if text in {"float16", "fp16"}:
        return torch.float16
    if text in {"bfloat16", "bf16"}:
        return torch.bfloat16
    if text in {"float32", "fp32"}:
        return torch.float32
    return default


def build_quantization_config(model_info):
    quant_info = model_info.get("quantization") if isinstance(model_info, dict) else None
    if not isinstance(quant_info, dict):
        quant_info = {}

    mode = (quant_info.get("mode") or os.getenv("DEFAULT_QUANT_MODE") or "").strip().lower()
    if mode not in {"4bit", "8bit"}:
        return None

    if mode == "4bit":
        compute_dtype = parse_torch_dtype(
            quant_info.get("computeDtype")
            or os.getenv("BNB_4BIT_COMPUTE_DTYPE")
            or "float16",
            torch.float16
        )
        quant_type = (
            quant_info.get("quantType")
            or os.getenv("BNB_4BIT_QUANT_TYPE")
            or "nf4"
        ).strip().lower()
        double_quant = parse_bool(
            quant_info.get("doubleQuant")
            if "doubleQuant" in quant_info
            else os.getenv("BNB_4BIT_DOUBLE_QUANT", "1")
        )
        return BitsAndBytesConfig(
            load_in_4bit=True,
            bnb_4bit_compute_dtype=compute_dtype,
            bnb_4bit_quant_type=quant_type,
            bnb_4bit_use_double_quant=double_quant
        )

    return BitsAndBytesConfig(load_in_8bit=True)


@app.get("/api/models")
def api_models():
    return jsonify({"models": load_manifest()})


@app.post("/api/load-model")
def api_load_model():
    data = request.get_json(silent=True) or {}
    model_id = data.get("modelId")
    if not model_id:
        return jsonify({"message": "modelId diperlukan."}), 400

    model_info = find_model(model_id)
    if not model_info:
        return jsonify({"message": "Model tidak ditemukan."}), 404

    model_path = resolve_model_path(model_info)
    if not model_path.exists():
        return jsonify({
            "message": f"Folder model tidak ditemukan: {model_path}"
        }), 404

    with MODEL_LOCK:
        if MODEL_STATE["model_id"] == model_id and MODEL_STATE["model"] is not None:
            return jsonify({"status": "already_loaded", "model": model_info})

        trust_remote_code = os.getenv("TRUST_REMOTE_CODE", "0") == "1"
        use_cuda = torch.cuda.is_available()
        use_accelerate = is_accelerate_available()
        torch_dtype = torch.float16 if use_cuda else torch.float32
        quant_config = build_quantization_config(model_info)
        if quant_config and not BNB_AVAILABLE:
            return jsonify({
                "message": "Quantization membutuhkan bitsandbytes. Install: pip install bitsandbytes"
            }), 500
        if quant_config and not use_cuda:
            return jsonify({
                "message": "Quantization membutuhkan CUDA. GPU tidak terdeteksi."
            }), 500
        if quant_config and not use_accelerate:
            return jsonify({
                "message": "Quantization membutuhkan accelerate. Install: pip install accelerate"
            }), 500

        device_map = "auto" if (use_cuda and (use_accelerate or quant_config)) else None
        if use_cuda and not use_accelerate:
            app.logger.warning(
                "CUDA tersedia tetapi 'accelerate' belum terpasang. "
                "Memuat model ke GPU tanpa device_map. "
                "Pertimbangkan install accelerate agar bisa memakai device_map=auto."
            )

        tokenizer = AutoTokenizer.from_pretrained(
            str(model_path),
            use_fast=True,
            trust_remote_code=trust_remote_code
        )
        if tokenizer.pad_token is None and tokenizer.eos_token is not None:
            tokenizer.pad_token = tokenizer.eos_token

        load_kwargs = {
            "dtype": torch_dtype,
            "device_map": device_map,
            "low_cpu_mem_usage": True,
            "trust_remote_code": trust_remote_code
        }
        if quant_config is not None:
            load_kwargs["quantization_config"] = quant_config

        model = AutoModelForCausalLM.from_pretrained(
            str(model_path),
            **load_kwargs
        )
        ensure_tokenizer_compatibility(model, tokenizer)
        if use_cuda and device_map is None:
            try:
                model = model.to("cuda")
            except RuntimeError as exc:
                app.logger.warning("Gagal memindahkan model ke CUDA: %s", exc)
        model.eval()
        if tokenizer.pad_token_id is not None:
            model.config.pad_token_id = tokenizer.pad_token_id
        elif tokenizer.eos_token_id is not None:
            tokenizer.pad_token = tokenizer.eos_token
            model.config.pad_token_id = tokenizer.eos_token_id
        else:
            model.config.pad_token_id = 0
            app.logger.warning("pad_token_id tidak ditemukan, fallback ke 0.")

        if not use_cuda:
            return jsonify({
                "message": "CUDA tidak tersedia. Model harus berjalan di GPU."
            }), 500

        using_gpu = False
        if hasattr(model, "hf_device_map") and model.hf_device_map:
            using_gpu = any("cuda" in str(device) for device in model.hf_device_map.values())
        else:
            using_gpu = get_model_device(model).type == "cuda"

        if not using_gpu:
            return jsonify({
                "message": "Model tidak berhasil dimuat ke GPU. Cek VRAM atau driver CUDA."
            }), 500

        MODEL_STATE.update({
            "model": model,
            "tokenizer": tokenizer,
            "model_id": model_id,
            "model_info": model_info
        })

    return jsonify({"status": "loaded", "model": model_info})


@app.post("/api/chat")
def api_chat():
    data = request.get_json(silent=True) or {}
    message = (data.get("message") or "").strip()
    history = data.get("history") or []
    model_id = data.get("modelId")
    weeks = data.get("weeks") or []

    if not message:
        return jsonify({"message": "Pesan tidak boleh kosong."}), 400

    with MODEL_LOCK:
        model = MODEL_STATE["model"]
        tokenizer = MODEL_STATE["tokenizer"]
        loaded_id = MODEL_STATE["model_id"]

    if model is None or tokenizer is None:
        return jsonify({"message": "Model belum di-load."}), 400

    if model_id and loaded_id and model_id != loaded_id:
        return jsonify({
            "message": "Model yang dipilih belum di-load. Silakan load model terlebih dahulu."
        }), 400

    prompt = build_prompt(history, message, tokenizer, weeks=weeks)
    inputs = tokenizer(prompt, return_tensors="pt")
    embedding = model.get_input_embeddings()
    input_ids = inputs.get("input_ids")
    if embedding is not None and input_ids is not None:
        vocab_size = embedding.num_embeddings
        max_token = int(input_ids.max().item())
        min_token = int(input_ids.min().item())
        if min_token < 0 or max_token >= vocab_size:
            app.logger.error(
                "Token ID di luar rentang vocab: min=%d max=%d vocab=%d",
                min_token,
                max_token,
                vocab_size
            )
            return jsonify({
                "message": "Token ID di luar rentang vocab. Coba load ulang model/tokenizer."
            }), 400
    device = get_model_device(model)
    inputs = {key: value.to(device) for key, value in inputs.items()}

    max_new_tokens = int(data.get("maxNewTokens") or DEFAULT_MAX_NEW_TOKENS)
    max_new_tokens = max(1, min(max_new_tokens, MAX_NEW_TOKENS_CAP))
    max_time = float(data.get("maxTime") or DEFAULT_MAX_TIME)
    temperature = float(data.get("temperature") or 0.7)
    top_p = float(data.get("topP") or 0.9)
    start_time = time.monotonic()

    with torch.no_grad():
        output_ids = model.generate(
            **inputs,
            max_new_tokens=max_new_tokens,
            max_time=max_time,
            do_sample=True,
            temperature=temperature,
            top_p=top_p,
            pad_token_id=tokenizer.pad_token_id,
            eos_token_id=tokenizer.eos_token_id
        )
    app.logger.info("Generate selesai dalam %.2fs", time.monotonic() - start_time)

    output_text = tokenizer.decode(output_ids[0], skip_special_tokens=True)
    if output_text.startswith(prompt):
        reply = output_text[len(prompt):].strip()
    else:
        reply = output_text.strip()

    if is_show_thinking():
        reply = strip_before_think_end(reply)
    else:
        reply = strip_reasoning(reply)
        reply = extract_assistant_reply(reply)

    if not reply:
        reply = "Maaf, saya belum mendapatkan jawaban yang bisa ditampilkan. Coba kirim ulang."

    return jsonify({"reply": reply})


@app.get("/api/health")
def api_health():
    return jsonify({
        "status": "ok",
        "modelLoaded": MODEL_STATE["model_id"] is not None
    })


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8000)
