
const mongoose = require('mongoose');

const connecttodb = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected successfully");

    } catch (e) {
        console.error("Connection to DB Error", e);
        process.exit(1);
    }
};
module.exports = connecttodb;