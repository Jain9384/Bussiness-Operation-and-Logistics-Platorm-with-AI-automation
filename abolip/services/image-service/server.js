require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json());

// Ensure uploads directory exists
const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Configure Multer for local storage (MVP for S3)
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, UPLOADS_DIR);
    },
    filename: function (req, file, cb) {
        const ext = path.extname(file.originalname);
        const uniqueName = `${uuidv4()}${ext}`;
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image files are allowed.'));
        }
    }
});

// Serve static images (so the frontend can render them)
app.use('/api/v1/images/storage', express.static(UPLOADS_DIR));

// Upload Endpoint
app.post('/api/v1/images/upload', upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        const type = req.body.type || 'generic'; // 'product', 'pod', 'warehouse'
        const imageUrl = `/api/v1/images/storage/${req.file.filename}`;

        console.log(`[Image Service] Received ${type} image: ${req.file.filename}`);

        // In a real S3 setup, this would return the bucket URL.
        // For MVP, we return the proxyable relative path.
        res.status(201).json({
            message: 'Image uploaded successfully',
            filename: req.file.filename,
            url: imageUrl,
            type: type,
            size: req.file.size
        });
    } catch (err) {
        console.error('Upload Error:', err);
        res.status(500).json({ error: 'Failed to process image upload' });
    }
});

app.get('/api/health', (req, res) => {
    res.json({ status: 'healthy', service: 'image-service', uploads_dir: UPLOADS_DIR });
});

const PORT = process.env.PORT || 8003;
app.listen(PORT, () => {
    console.log(`🖼️  Image Management Service running on port ${PORT}`);
});
