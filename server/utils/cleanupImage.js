const { destroyCloudinaryImage } = require('../config/cloudinary');

const collectUploadedFiles = (req) => {
  const files = [];

  if (req.file) {
    files.push(req.file);
  }

  if (Array.isArray(req.files)) {
    files.push(...req.files);
  } else if (req.files && typeof req.files === 'object') {
    Object.values(req.files).forEach((group) => {
      if (Array.isArray(group)) {
        files.push(...group);
      }
    });
  }

  return files;
};

const cleanupImage = async (req) => {
  const files = collectUploadedFiles(req);
  const publicIds = files.map((file) => file.filename).filter(Boolean);

  if (publicIds.length === 0) return;

  await Promise.allSettled(publicIds.map((id) => destroyCloudinaryImage(id)));
};

module.exports = cleanupImage;
