const mongoose = require('mongoose');

const connectToDB = async () => {
    try {
        await mongoose.connect('mongodb+srv://k:tryhard1!@books.yybggnr.mongodb.net/');
        console.log('Mongo DB Connected successfully');
    } catch (e) {
        console.error("MongoDB Connection Error", e);
        process.exit(1);
    }
}

module.exports = connectToDB;