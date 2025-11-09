const express = require('express');
const { createPost, getPosts, getPost, getUserPosts, getCurrentUserPosts, deletePost } = require('../controllers/post-controller');
const { authenticateRequest } = require('../middlewares/authmiddleware');

const router = express();
//middleware --This will tell Authorized user or not
router.use(authenticateRequest);

router.post("/create-post", createPost);
router.get("/getposts", getPosts);
router.get("/getpost/:id", getPost);
router.get("/getposts/:userid", getUserPosts);
router.get("/myposts", getCurrentUserPosts);
router.delete("/delete/:id", deletePost);


module.exports = router;