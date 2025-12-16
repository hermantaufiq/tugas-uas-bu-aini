const fs = require('fs');

// Magic bytes untuk image files
const MAGIC_BYTES = {
  png: [0x89, 0x50, 0x4e, 0x47],
  jpg: [0xff, 0xd8, 0xff],
  jpeg: [0xff, 0xd8, 0xff],
  gif: [0x47, 0x49, 0x46]
};

/**
 * Validasi magic bytes file untuk memastikan file adalah image
 * @param {string} filePath - Path ke file
 * @returns {boolean} - True jika valid image, false jika tidak
 */
function isValidImageFile(filePath) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buffer = Buffer.alloc(4);
    fs.readSync(fd, buffer, 0, 4, 0);
    fs.closeSync(fd);

    // Check PNG
    if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
      return true;
    }
    
    // Check JPG/JPEG
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
      return true;
    }

    // Check GIF
    if (buffer[0] === 0x47 && buffer[1] === 0x49 && buffer[2] === 0x46) {
      return true;
    }

    return false;
  } catch (err) {
    console.error('File validation error:', err);
    return false;
  }
}

/**
 * Validasi ukuran file
 * @param {number} fileSize - Ukuran file dalam bytes
 * @param {number} maxSize - Ukuran maksimal dalam bytes
 * @returns {boolean} - True jika valid
 */
function isValidFileSize(fileSize, maxSize = 10 * 1024 * 1024) {
  return fileSize > 0 && fileSize <= maxSize;
}

/**
 * Validasi dimensi gambar (optional)
 * @param {number} width - Lebar gambar
 * @param {number} height - Tinggi gambar
 * @returns {boolean} - True jika valid
 */
function isValidImageDimension(width, height, minSize = 100, maxSize = 4000) {
  return width >= minSize && width <= maxSize && height >= minSize && height <= maxSize;
}

module.exports = {
  isValidImageFile,
  isValidFileSize,
  isValidImageDimension
};
