const express = require('express');
const router = express.Router();

const upload = require('../config/multer');
const uploadController = require('../controllers/upload.controller');
const { protect } = require('../middlewares/auth.middleware');
const AppError = require('../utils/AppError');

router.use(protect);

const handleUpload = (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new AppError('File is too large. Max size is 5MB.', 400, 'FILE_TOO_LARGE'));
      }
      return next(err);
    }
    next();
  });
};

router.post('/', handleUpload, uploadController.uploadFile);

module.exports = router;
