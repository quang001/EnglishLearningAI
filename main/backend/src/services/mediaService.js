import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';

export function imageFileToDataUrl(file) {
  return `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;
}

export function serializeUploadedImage(file) {
  return {
    filename: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
    dataUrl: imageFileToDataUrl(file)
  };
}

function hasCloudinaryConfig() {
  return Boolean(env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret);
}

export async function storeUploadedImage(file, { folder = 'vocabai/uploads' } = {}) {
  const dataUrl = imageFileToDataUrl(file);

  if (!hasCloudinaryConfig()) {
    return {
      storageProvider: 'inline-data-url',
      url: dataUrl,
      publicId: '',
      image: serializeUploadedImage(file)
    };
  }

  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret
  });

  const result = await cloudinary.uploader.upload(dataUrl, {
    folder,
    resource_type: 'image',
    overwrite: false
  });

  return {
    storageProvider: 'cloudinary',
    url: result.secure_url,
    publicId: result.public_id,
    image: {
      filename: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      url: result.secure_url,
      dataUrl
    }
  };
}
