
const Joi = require('joi');

const mediaSchema = Joi.object({
    // Validate fields that *will be saved* to the database
    publicId: Joi.string().required().messages({
        'any.required': 'Cloudinary public ID is required.',
        'string.base': 'publicId must be a string.'
    }),
    originalName: Joi.string().required().max(255).messages({
        'any.required': 'Original filename is required.',
        'string.max': 'Original filename must be less than 255 characters.'
    }),
    MimeType: Joi.string().required().valid('image/jpeg', 'image/png', 'video/mp4', 'image/gif', 'image/webp').messages({
        'any.required': 'MimeType is required.',
        'any.only': 'Invalid MimeType. Only JPEG, PNG, MP4, and GIF are allowed.'
    }),
    url: Joi.string().uri().required().messages({
        'any.required': 'Media URL is required.',
        'string.uri': 'URL must be a valid URI.'
    }),
    userId: Joi.string().required().messages({
        'any.required': 'User ID is required for media ownership.'
    })
});

module.exports = {
    mediaSchema
};