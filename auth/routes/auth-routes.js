const express = require('express');
const { registerUser, loginuser, changepassword } = require('../controller/auth-controller');
const authmiddleware = require('../middleware/auth-middleware');

const router = express.Router();


router.post('/register', registerUser);
router.post('/login', loginuser);
router.post('/changep', authmiddleware, changepassword);

module.exports = router;