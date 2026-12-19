const multer = require('multer');
const AppError = require('../utils/AppError');
const { uploadBufferToCloudinary } = require('../config/cloudinary');

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return cb(
      new AppError('Invalid image format. Allowed formats: jpg, jpeg, png, webp', 400),
      false
    );
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB
  },
});

const uploadToCloudinary = (folder = 'general') => async (req, res, next) => {
  if (!req.file) {
    return next();
  }

  const result = await uploadBufferToCloudinary(req.file.buffer, folder);
  req.file.path = result.secure_url;
  req.file.filename = result.public_id;
  next();
};

module.exports = {
  upload,
  uploadToCloudinary,
};
