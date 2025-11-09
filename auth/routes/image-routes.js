const express = require('express');
const authmiddleware = require("../middleware/auth-middleware");
const adminmiddleware = require('../middleware/admin-middleware');
const uploadmiddleware = require('../middleware/upload-middleware');
const { uploadImagecontroller, fetchimagecontroller, deleteImageController } = require('../controller/image-controller');


const router = express.Router();

//upload image
router.post('/upload', authmiddleware, adminmiddleware, uploadmiddleware.single('image'), uploadImagecontroller);

router.get("/get", authmiddleware, fetchimagecontroller);
router.delete("/:id", authmiddleware, adminmiddleware, deleteImageController);

module.exports = router;