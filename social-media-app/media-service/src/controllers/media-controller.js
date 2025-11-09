const { uploadMedia } = require('../utils/cloudinary');
const logger = require('../utils/logger');
const Media = require('../models/Media');
const { mediaSchema } = require('../utils/mediaValidation');
const axios = require('axios');

const uploadMediaController = async (req, res) => {
    logger.info("uploadMediaController hit -->");
    //console.log('incoming request---> ', req.file);
    try {
        if (!req.file) {
            logger.error("File is not found. Please add a file.");
            return res.status(400).json({
                success: false,
                message: "File not found"
            });
        }
        const { originalname, mimetype, buffer } = req.file;
        const userId = req.user.userId;

        logger.info(`File details ;name :${originalname} ->Type :${mimetype}.`);
        logger.info('uploading to cloudinary start ...');

        const cloudinaryUploadResult = await uploadMedia(req.file);
        logger.info(`CloudinaryUploadResult ->${cloudinaryUploadResult}`);

        //validation of media Schema
        const mediaData = {
            publicId: cloudinaryUploadResult.public_id,
            originalName: originalname,
            MimeType: mimetype, // Use the correct case as per your Mongoose schema
            url: cloudinaryUploadResult.secure_url,
            userId: userId
        };

        const { error } = mediaSchema.validate(mediaData, { abortEarly: false });

        if (error) {
            // Log the Joi validation error details
            logger.error("Joi Validation Failed:", error.details);
            return res.status(400).json({
                success: false,
                message: "Validation failed for media data.",
                errors: error.details.map(d => d.message)
            });
        }

        const newlyCreatedMedia = new Media(
            mediaData
        );
        await newlyCreatedMedia.save();

        res.status(200).json({
            success: true,
            mediaId: newlyCreatedMedia._id,
            url: newlyCreatedMedia.url,
            message: "Media uploaded successfully"
        });

    } catch (error) {
        logger.error("Error in uploadMediaController-->", error);
        res.status(500).json({
            success: false,
            message: "Error in uploadingMedia"
        });
    }
};

const getAllMedia = async (req, res) => {
    allMedia = await Media.find({});
    const userId = req.headers['x-user-id'];
    if (!userId) {
        return res.status(401).json({ success: false, message: "missing authentication in this service" });
    }
    const userdetails = await axios.get(
        `http://localhost:3002/api/posts/getposts`,
        {
            headers: {
                'x-user-id': userId
            }
        }
    );
    const postsDataWrapper = userdetails.data;

    // Default to an empty array if the posts array property is missing or if the whole data is empty
    const postsArray = Array.isArray(postsDataWrapper)
        ? postsDataWrapper              // Case 1: If it is the array directly
        : Array.isArray(postsDataWrapper.posts)
            ? postsDataWrapper.posts      // Case 2: If the array is inside a 'posts' property
            : [];

    //console.log("userdetails --> ", userdetails.data);
    //console.log("allMedia --> ", allMedia);
    const simplifiedPosts = postsArray.map(post => ({
        postId: post._id,
        content: post.content,
    }));
    return res.status(200).json({
        totalposts: simplifiedPosts.length,
        posts: simplifiedPosts,
        media: allMedia.map(item => item.publicId),
        totalmedia: allMedia.length
    });
}

const getAllMedias = async (req, res) => {
    try {
        const results = await Media.find({});
        res.json({ results });
    } catch (e) {
        logger.error("Error fetching Medias in getAllMedias");
        res.status(500).json({
            success: false,
            message: "Error fetching medias"
        });
    }
}
module.exports = { uploadMediaController, getAllMedia, getAllMedias };