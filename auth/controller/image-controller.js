const Image = require('../models/image');
const { uploadtocloudinary } = require('../helpers/cloudinary-helper');
const fs = require('fs');
const cloudinary = require('../config/cloudinary');

const uploadImagecontroller = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'File is required. Upload Image'
            })
        }
        const { url, publicId } = await uploadtocloudinary(req.file.path);
        //store url,publiId and uploader userid details in db
        const newlyuploadedImage = new Image({
            url,
            publicId,
            uploadedBy: req.userInfo.userid
        });
        await newlyuploadedImage.save();

        //delete file from local storage
        fs.unlinkSync(req.file.path); //If ths line is commented when you upload a file then in local the file wont be stored only in cloudinary it will be stored.

        res.status(201).json({
            success: true,
            message: 'image uploaded successfully',
            image: newlyuploadedImage
        });
    } catch (error) {
        console.log('error in imagecontroller', error);
        res.status(500).json({
            success: false,
            message: "something went wrong try again"
        });
    }
}

const fetchimagecontroller = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 3;
        const skip = (page - 1) * limit;
        const sortBy = req.query.sortBy || 'createdAt';
        const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
        const totalImages = await Image.countDocuments();
        const totalPages = Math.ceil(totalImages / 2);

        const sortObj = {};
        sortObj[sortBy] = sortOrder;
        const images = await Image.find().sort(sortObj).skip(skip).limit(limit);
        //const images = await Image.find({});
        if (images) {
            res.status(200).json({
                success: true,
                currentpage: page,
                totalpages: totalPages,
                totalimages: totalImages,
                data: images
            });
        }
    } catch (e) {
        console.log("There is a error in fetchimagecontroller", e);
        res.status(500).json({
            success: false,
            message: "Error in imagecontroller file"
        });
    }
}
const deleteImageController = async (req, res) => {
    try {
        const getCurrentIdOfImageToBeDeleted = req.params.id;
        const userId = req.userInfo.userid;
        const image = await Image.findById(getCurrentIdOfImageToBeDeleted);

        if (!image) {
            return res.status(404).json({
                success: false,
                message: "Image not found",
            });
        }
        //check if this image is uploaded by the current user who is trying to delete this image
        if (image.uploadedBy.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: `You are not authorized to delete this image because you haven't uploaded it`,
            });
        }

        //delete this image first from your cloudinary stroage
        await cloudinary.uploader.destroy(image.publicId);

        //delete this image from mongodb database
        await Image.findByIdAndUpdate(getCurrentIdOfImageToBeDeleted);

        res.status(200).json({
            success: true,
            message: "Image deleted successfully",
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            success: false,
            message: "Something went wrong! Please try again",
        });
    }
};

module.exports = { uploadImagecontroller, fetchimagecontroller, deleteImageController };