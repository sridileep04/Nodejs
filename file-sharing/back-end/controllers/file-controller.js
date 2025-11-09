const multer = require('multer');
const fileModel = require('../models/file-model');
const path = require('path');
const { v4: uuid4 } = require('uuid');

let storage = multer.diskStorage({
    destination: (req, res, cb) => cb(null, '/uploads'),
    filename: (req, res, cb) => {
        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${Path2D.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
})
let upload = multer({
    storage,
    limit: { fileSize: 1000000 * 100 }
}).single('myfile');

const uploadFile = async (req, res) => {

    //Store file
    upload(req, res, async (err) => {
        //Validate request
        if (!req.file) {
            return res.json({ error: "All fields are required" });
        }
        if (err) {
            return res.status(500).send({ error: err.message });
        }
        //Store file in DB
        const file = new fileModel({
            filename: req.file.filename,
            uuid: uuid4(),
            path: req.file.path,
            size: req.file.size
        });
        const response = await file.save();
        return res.status(200).json({
            file: `${process.env.APP_BASE_URL}/files/${response.uuid}`
        });
    })
}
module.exports = { uploadFile };