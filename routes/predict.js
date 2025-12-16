const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { isValidImageFile, isValidFileSize } = require('../services/fileValidationService');

const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, '../uploads');
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${uuidv4()}${path.extname(file.originalname)}`)
});

const upload = multer({ 
  storage, 
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (req, file, cb) => {
    // Validate MIME type
    const allowedMimes = ['image/png', 'image/jpeg', 'image/gif', 'image/jpg'];
    if (!allowedMimes.includes(file.mimetype)) {
      return cb(new Error('Only PNG, JPG, and GIF files are allowed'));
    }
    cb(null, true);
  }
});

const controller = require('../controllers/predictController');

// Middleware untuk validasi file setelah upload
const validateUploadedFile = (req, res, next) => {
  if (!req.file) {
    return next(); // Biarkan controller handle "no file"
  }

  // Validasi magic bytes
  if (!isValidImageFile(req.file.path)) {
    fs.unlinkSync(req.file.path); // Hapus file yang tidak valid
    return res.status(400).json({ error: 'Invalid image file. File must be valid PNG, JPG, or GIF' });
  }

  // Validasi ukuran
  if (!isValidFileSize(req.file.size, MAX_FILE_SIZE)) {
    fs.unlinkSync(req.file.path);
    return res.status(400).json({ error: `File size exceeds maximum limit of ${MAX_FILE_SIZE / 1024 / 1024}MB` });
  }

  next();
};

router.post('/', upload.single('image'), validateUploadedFile, controller.handlePredict);

module.exports = router;
