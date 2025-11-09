const Search = require("../models/Search");
const logger = require("../utils/logger");


async function handlePostCreated(event) {
    logger.info("handlePostCreated hit -->");
    try {
        const newSearchPost = new Search({
            postId: event.postId,
            userId: event.userId,
            content: event.content,
            createdAt: event.createdAt
        });
        await newSearchPost.save();
        logger.info(`Search post created : ${event.postId},newsearchpostid->${newSearchPost._id.toString()}`);
    } catch (error) {
        logger.error("Error in handlePostCreated", error);
    }
};

async function handlePostDeleted(event) {
    try {
        logger.info("handlePostDeleted hit -->");
        // console.log(event);
        await Search.findOneAndDelete({ postId: event.postid });
        logger.info(`Search post deleted :${event.postid}`);
    } catch (error) {
        logger.error("Error in handlePostDeleted", error);
    }
}
module.exports = { handlePostCreated, handlePostDeleted };