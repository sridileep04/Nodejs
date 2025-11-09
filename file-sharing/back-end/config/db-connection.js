const mongoose = require('mongoose');
require('dotenv').config();

function connectDB() {
    // Database connection is initiated here
    mongoose.connect(process.env.MONGODB_URL, {
        useNewUrlParser: true,
        useUnifiedTopology: true
        // Note: useCreateIndex, useFindAndModify are deprecated and should be removed
    });

    const connection = mongoose.connection;

    // 1. Success Listener (Event-based)
    connection.once('open', () => {
        console.log('Database connected 🥳');
    });

    // 2. Failure Listener (Event-based)
    // Listen for the 'error' event to catch connection failures
    connection.on('error', (err) => {
        console.log('Connection failed ☹️');
        console.error('Mongoose Connection Error:', err);
        // You might want to exit the process or attempt to reconnect here
    });
}

module.exports = connectDB;