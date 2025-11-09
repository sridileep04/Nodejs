const express = require('express');
const user = require('../models/user');
const router = express.Router();

router.get('/all', async (req, res) => {
    const data1 = await user.find({});
    res.json({
        message: "welcome to all users page",
        data: data1,
    });
});

module.exports = router;
