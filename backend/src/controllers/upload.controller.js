const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const uploadFile = (req, res, next) => {
  if (!req.file) {
    return next(new AppError('No file was uploaded.', 400, 'NO_FILE_UPLOADED'));
  }

  const fileUrl = `/uploads/${req.file.filename}`;

  logger.info('File uploaded', { filename: req.file.filename, userId: req.user.id });

  res.status(201).json({
    success: true,
    data: {
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      url: fileUrl,
    },
  });
};

module.exports = { uploadFile };
