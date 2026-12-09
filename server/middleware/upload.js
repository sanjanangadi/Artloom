// middleware/upload.js
// Multer memory storage for craft photo & proof document uploads (Cloudinary or local fallback)

const multer = require('multer');

const storage = multer.memoryStorage();

const imageFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed.'), false);
  }
};

const documentFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only image (JPG/PNG/WEBP) or PDF files are allowed for craft proof.'), false);
  }
};

const uploadImages = multer({
  storage,
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const uploadDocs = multer({
  storage,
  fileFilter: documentFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

module.exports = {
  uploadSingle: (fieldName) => uploadImages.single(fieldName),
  uploadMultiple: (fieldName, maxCount = 5) => uploadImages.array(fieldName, maxCount),
  uploadDocument: (fieldName) => uploadDocs.single(fieldName),
};
