const express = require('express');
const { searchPostController } = require('../controllers/searchcontroller');
const { authenticateRequest } = require('../middlewares/authmiddleware');

const router = express.Router();

router.use(authenticateRequest);
router.get('/posts', searchPostController);

module.exports = router;