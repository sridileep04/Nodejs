require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

//app.use(cors());

//express json middleware
app.use(express.json());

app.listen(PORT, () => {
    console.log(`The server is listening on port ${PORT}`);
});