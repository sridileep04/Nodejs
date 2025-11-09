const { uploadFile } = require('../controllers/file-controller');
const router = require('express').Router();

router.post('fileupload', uploadFile);

module.exports = router;