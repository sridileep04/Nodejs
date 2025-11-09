const express = require('express');
const { registerUser,
    getUser,
    loginUser,
    refreshTokenUser,
    logoutUser } = require('../controllers/identity-controller');
const router = express.Router();

router.post('/register', registerUser);
router.get('/getusers', getUser);
router.post('/login', loginUser);
router.post('/refresh-token', refreshTokenUser);
router.post('/logout', logoutUser);


module.exports = router;