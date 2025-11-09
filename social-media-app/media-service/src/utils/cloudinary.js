const cloudinary = require('cloudinary').v2;
const logger = require('./logger');

cloudinary.config({
    cloud_name: process.env.cloud_name,
    api_key: process.env.api_key,
    api_secret: process.env.api_secret
});

const uploadMedia = (file) => {
    logger.info('uploadMedia hit -->');
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                resource_type: "auto"
            },
            (error, result) => {
                if (error) {
                    logger.error("Error while uploading to cloudinary-->", error);
                    reject(error);
                } else {
                    resolve(result);
                }
            }
        );
        uploadStream.end(file.buffer);
    });
};

const deleteMedia = async (publicId) => {
    try {
        const result = await cloudinary.uploader.destroy(publicId);
        logger.info("Media deleted from cloud");
        return result;
    } catch (e) {
        logger.error("Error in deleteMedia", e);
        throw error
    };
}
module.exports = { uploadMedia, deleteMedia };