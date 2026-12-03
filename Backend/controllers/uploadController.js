const cloudinary = require('../config/cloudinary');

const uploadImage = async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ message: 'An image file is required' });
  }

  try {
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        { resource_type: 'image' },
        (error, uploadedImage) => {
          if (error) {
            reject(error);
            return;
          }

          if (!uploadedImage) {
            reject(new Error('Cloudinary returned no upload result'));
            return;
          }

          resolve(uploadedImage);
        },
      );

      uploadStream.end(req.file.buffer);
    });

    return res.status(201).json({
      data: {
        publicId: result.public_id,
        url: result.secure_url,
      },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { uploadImage };
