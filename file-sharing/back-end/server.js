require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db-connection');
const router = require('./routes/file-routes');

const app = express();
const PORT = process.env.PORT || 3000;

connectDB();

app.use(express.json());

//routes
app.use('/api', router);

app.listen(PORT, () => {
    console.log(`This app is listening on port ${PORT}`);
});