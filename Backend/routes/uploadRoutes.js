const express = require('express');
const multer = require('multer');
const { uploadImage } = require('../controllers/uploadController');

const router = express.Router();
const allowedImageTypes = new Set([
  'image/gif',
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1,
  },
  fileFilter(req, file, callback) {
    if (!allowedImageTypes.has(file.mimetype)) {
      const error = new Error('Only GIF, JPEG, PNG, and WebP images are allowed');
      error.statusCode = 400;
      callback(error);
      return;
    }

    callback(null, true);
  },
}).single('image');

const handleUpload = (req, res, next) => {
  upload(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      error.statusCode = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    }

    next(error);
  });
};

router.post('/', handleUpload, uploadImage);

module.exports = router;
