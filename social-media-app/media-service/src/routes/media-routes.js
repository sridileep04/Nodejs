const express = require('express');
const multer = require('multer');

const { uploadMediaController, getAllMedia, getAllMedias } = require('../controllers/media-controller');
const { authenticateRequest } = require('../middlewares/authmiddleware');
const logger = require('../utils/logger');

const router = express.Router();

//Configure multer for uploading a file
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024
    }
}).single('file');

const MulterValidation = (req, res, next) => {
    logger.info("MulterValidation hit-->")
    upload(req, res, function (err) {
        if (err instanceof multer.MulterError) {
            logger.error('Multer error while uploading', err)
            return res.status(400).json({
                message: "Error in multer while uploading",
                error: err.message,
                stack: err.stack
            });
        } else if (err) {
            logger.error("Unknown error occures in MulterValidation", err);
            return res.status(500).json({
                message: "Unknown error in MulterValidation",
                error: err.message,
                stack: err.stack
            });
        }
        if (!req.file) {
            return res.status(400).json({
                message: "No file found"
            });
        }
        next();
    });
};
router.post('/upload', authenticateRequest, MulterValidation, uploadMediaController);
//Getting all the media with posts
router.get('/getmedias', authenticateRequest, getAllMedia);
router.get('/getallmedias', authenticateRequest, getAllMedias);


module.exports = router;