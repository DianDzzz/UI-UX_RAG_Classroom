const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Path to Material/Subject1 directory (two levels up from this file)
const MATERIAL_PATH = path.join(__dirname, '..', 'Material', 'Subject1');

// Ensure Material path exists
if (!fs.existsSync(MATERIAL_PATH)) {
    fs.mkdirSync(MATERIAL_PATH, { recursive: true });
}

// ==================== API Routes ====================

/**
 * GET /api/sections
 * Get all sections and their files
 */
app.get('/api/sections', (req, res) => {
    try {
        const sections = fs.readdirSync(MATERIAL_PATH)
            .filter(file => {
                const fullPath = path.join(MATERIAL_PATH, file);
                return fs.statSync(fullPath).isDirectory();
            })
            .sort((a, b) => {
                const numA = parseInt(a.replace('Seg', '')) || 0;
                const numB = parseInt(b.replace('Seg', '')) || 0;
                return numA - numB;
            })
            .map(section => {
                const sectionPath = path.join(MATERIAL_PATH, section);
                const files = fs.readdirSync(sectionPath)
                    .filter(file => {
                        const fullPath = path.join(sectionPath, file);
                        return fs.statSync(fullPath).isFile();
                    })
                    .sort();
                
                return {
                    name: section,
                    files: files
                };
            });

        res.json({ success: true, sections });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * POST /api/sections
 * Add a new section (folder)
 * Body: { sectionName }
 */
app.post('/api/sections', (req, res) => {
    try {
        const { sectionName } = req.body;
        
        if (!sectionName) {
            return res.status(400).json({ success: false, error: 'Section name is required' });
        }

        const sectionPath = path.join(MATERIAL_PATH, sectionName);
        
        if (fs.existsSync(sectionPath)) {
            return res.status(400).json({ success: false, error: 'Section already exists' });
        }

        fs.mkdirSync(sectionPath, { recursive: true });
        res.status(201).json({ success: true, message: 'Section created successfully', section: sectionName });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * DELETE /api/sections/:sectionName
 * Delete a section (folder and all contents)
 */
app.delete('/api/sections/:sectionName', (req, res) => {
    try {
        const { sectionName } = req.params;
        const sectionPath = path.join(MATERIAL_PATH, sectionName);

        if (!fs.existsSync(sectionPath)) {
            return res.status(404).json({ success: false, error: 'Section not found' });
        }

        fs.rmSync(sectionPath, { recursive: true, force: true });
        res.json({ success: true, message: 'Section deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

/**
 * DELETE /api/sections/:sectionName/files/:fileName
 * Delete a file from a section
 */
app.delete('/api/sections/:sectionName/files/:fileName', (req, res) => {
    try {
        const { sectionName, fileName } = req.params;
        const decodedFileName = decodeURIComponent(fileName);
        const filePath = path.join(MATERIAL_PATH, sectionName, decodedFileName);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ success: false, error: 'File not found' });
        }

        fs.unlinkSync(filePath);
        res.json({ success: true, message: 'File deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==================== Health Check ====================
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Server is running',
        materialPath: MATERIAL_PATH,
        timestamp: new Date().toISOString()
    });
});

// ==================== Start Server ====================
app.listen(PORT, () => {
    console.log(`\n${'='.repeat(50)}`);
    console.log(`🚀 Material Server Running!`);
    console.log(`   URL: http://localhost:${PORT}`);
    console.log(`   Material Path: ${MATERIAL_PATH}`);
    console.log(`${'='.repeat(50)}\n`);
});
