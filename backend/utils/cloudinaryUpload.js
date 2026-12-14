import { v2 as cloudinary } from 'cloudinary';
import { Readable } from 'stream';

export const uploadImage = (buffer, publicId) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                public_id: publicId,
                overwrite: true,
                resource_type: 'image',
            },
            (error, result) => {
                if (error) reject(error);
                else resolve(result);
            }
        );
        Readable.from(buffer).pipe(uploadStream);
    });
};

export const deleteImage = async (publicId) => {
    if (!publicId) return;
    try {
        await cloudinary.uploader.destroy(publicId);
    } catch (error) {
        console.log('Cloudinary delete error:', error.message);
    }
};

export const getUserImagePath = (username, type, suffix = '') => {
    const base = `users/${username}`;
    if (type === 'profile') return `${base}/profile`;
    return `${base}/posts/${suffix || Date.now()}`;
};
