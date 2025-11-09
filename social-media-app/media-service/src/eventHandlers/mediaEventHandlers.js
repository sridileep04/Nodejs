const Media = require("../models/Media");
const { deleteMedia } = require("../utils/cloudinary");
const logger = require("../utils/logger");

const handlePostDeleted = async (event) => {
    //console.log(event, "consumeeventeventevent");
    const { postid, mediaIds } = event;
    //console.log(`mediaids in mediaeventhandler ${mediaIds}`);
    try {
        // const mediaToDelete = await Media.find({ _id: { $in: mediaIds } });
        const mediaToDelete = await Media.find({ publicId: { $in: mediaIds } });
        for (const media of mediaToDelete) {
            await deleteMedia(media.publicId);
            //await Media.findByIdAndDelete(media._id);
            await Media.deleteMany({ publicId: { $in: mediaIds } });
            logger.info(`Deleted media ${media._id} associated with this deleted post ${postid}`);
        }
        logger.info(`Processed the deletion of media of post id ${postid}`);
    } catch (error) {
        logger.error("Error in handlePostDeleted media deleting failed.", error);
    }
}
module.exports = { handlePostDeleted };