const logger = require('../utils/logger');
const Post = require('../models/Post');
const { validatePost } = require('../utils/validation');
const { publishEvent } = require('../utils/rabbitmq');

async function invalidatepostcache(req, input) {

    const cachedkey = `post:${input}`;
    await req.redisClient.del(cachedkey);

    const keys = await req.redisClient.keys("posts:*");
    if (keys.length > 0) {
        await req.redisClient.del(keys);
    }
}

const createPost = async (req, res) => {
    logger.info('Create endpoint hit -->');
    try {
        //validate the schema
        const { error } = validatePost(req.body);
        if (error) {
            logger.warn(`Validation error in createPost ,${error}`);
            return res.status(400).json({
                success: false,
                message: error.details[0].message
            });
        }

        const { content, mediaUrls } = req.body;
        // logger.info("post service-->content-->", content);
        // logger.info("Post-service-->mediaUrls-->", mediaUrls);
        // logger.info("post-service-->userdetails-->", req.user.userId);
        const newlyCreatedPost = new Post({
            user: req.user.userId,
            content,
            mediaUrls: mediaUrls || []
        });
        await newlyCreatedPost.save();

        //publishing event 
        await publishEvent("post.created", {
            postId: newlyCreatedPost._id.toString(),
            userId: newlyCreatedPost.user.toString(),
            content: newlyCreatedPost.content,
            createdAt: newlyCreatedPost.createdAt
        })
        //calling invalidatecache
        await invalidatepostcache(req, newlyCreatedPost._id.toString())
        logger.info("Post created successfully ->", newlyCreatedPost);
        res.status(200).json({
            success: true,
            message: "post created successfully"
        });

    } catch (error) {
        logger.error('Error in createPost-->', error);
        res.status(500).json({
            success: false,
            message: "Error in creating Post"
        });
    }
};

const getPosts = async (req, res) => {
    try {
        logger.info("getPosts hit -->");
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const startindex = (page - 1) * 10;
        const cachekey = `posts:${page}:${limit}`;
        const cachedposts = await req.redisClient.get(cachekey);

        if (cachedposts) {
            return res.json(JSON.parse(cachedposts))
        }
        const posts = await Post.find({})
            .sort({ createdAt: -1 })
            .skip(startindex)
            .limit(limit);

        const total = await Post.countDocuments();
        const result = {
            posts,
            currentpage: page,
            totalpages: Math.ceil(total / limit),
            totalposts: total
        };

        //saving result in redis cache
        await req.redisClient.setex(cachekey, 300, JSON.stringify(result));

        res.status(200).json({
            status: true,
            results: posts.length,
            postsposted: result,
        })
    } catch (error) {
        logger.error('Error in getPosts-->', error);
        res.status(500).json({
            success: false,
            message: "Error in fetching Posts"
        });
    }
};

const getPost = async (req, res) => {
    logger.info("getPost hit -->");
    try {
        const postid = req.params.id;
        if (!postid) {
            return res.status(404).json({
                success: false,
                message: "Provide post id"
            });
        }
        const cachekey = `post:${postid}`;
        const cachedpost = await req.redisClient.get(cachekey);
        if (cachedpost) {
            return res.json(JSON.parse(cachedpost));
        }

        const singlepost = await Post.findById(postid);
        if (!singlepost) {
            return res.status(404).json({
                success: false,
                message: "post is not available with given id"
            });
        }
        await req.redisClient.setex(cachekey, 3000, JSON.stringify(singlepost));

        res.status(200).json({
            success: true,
            data: singlepost
        });

    } catch (error) {
        logger.error('Error in getPost-->', error);
        res.status(500).json({
            success: false,
            message: "Error in fetching Post by ID"
        });
    }
};

const getUserPosts = async (req, res) => {
    try {
        logger.info("getUserPosts hit -->");
        const userid = req.params.userid;
        if (!userid) {
            return res.status(400).json({
                success: false,
                message: "Provide user id"
            });
        }
        const cachekey = `posts:${userid}`;
        const cacheduserposts = await req.redisClient.get(cachekey);
        if (cacheduserposts) {
            return res.json(JSON.parse(cacheduserposts));
        };
        const userposts = await Post.find({ user: userid }, { content: 1 });
        await req.redisClient.setex(cachekey, 300, JSON.stringify(userposts));
        if (!userposts) {
            return res.status(400).json({
                success: false,
                message: "posts are not available with given id"
            });
        }
        res.status(200).json({
            success: true,
            data: userposts
        });

    } catch (error) {
        logger.error('Error in getPost-->', error);
        res.status(500).json({
            success: false,
            message: "Error in fetching Provided User"
        });
    }
}

const getCurrentUserPosts = async (req, res) => {

    try {
        logger.info("getCurrentUserPosts hit -->");
        const currentuserid = req.user.userId;
        const cachekey = `currentuserposts:${currentuserid}`;
        const cacheduserposts = await req.redisClient.get(cachekey);
        if (cacheduserposts) {
            return res.json(JSON.parse(cacheduserposts));
        };
        const userposts = await Post.find({ user: currentuserid }, { content: 1 });
        await req.redisClient.setex(cachekey, 300, JSON.stringify(userposts));
        if (!userposts) {
            return res.status(400).json({
                success: false,
                message: "posts are not available with given id"
            });
        }

        if (!userposts) {
            return res.status(400).json({
                success: false,
                message: "You didnt uploaded any posts yet"
            });
        }
        res.status(200).json({
            success: true,
            data: userposts
        });

    } catch (error) {
        logger.error('Error in getCurrentUserPosts-->', error);
        res.status(500).json({
            success: false,
            message: "Error in fetching CurrentUserPosts"
        });
    }

};

const deletePost = async (req, res) => {
    try {
        logger.info("deletePost hit -->");
        const postid = req.params.id;
        if (!postid) {
            return res.status(400).json({
                success: false,
                message: "Provide post id"
            });
        }
        const userposts = await Post.findOneAndDelete({
            _id: postid,
            user: req.user.userId
        });
        // logger.info(`postid-->${postid}`);
        // logger.info(`user-->${req.user.userId}`);
        if (!userposts) {
            return res.status(404).json({
                success: false,
                message: "post not found"
            });
        }
        //publish post delete method
        await publishEvent("post.deleted", {
            postid: userposts._id.toString(),
            userId: req.user.userId,
            mediaIds: userposts.mediaUrls
        });

        await invalidatepostcache(req, req.params.id);
        res.status(200).json({
            success: true,
            message: "Post deleted successfully",
            data: userposts
        });

    } catch (error) {
        logger.error('Error in deletePost-->', error);
        res.status(500).json({
            success: false,
            message: "Error in deleteing a Post"
        });
    }
};

module.exports = { createPost, getPost, getPosts, getUserPosts, getCurrentUserPosts, deletePost };