require('dotenv').config();
const express = require('express');
const connectToDB = require('./database/db');
const bookroutes = require("./routes/book-routes");

const app = express();

const port = process.env.PORT || 3000;

//connect to your database
connectToDB();

//middleware -> express.json()
app.use(express.json());

//Routes
app.use('/api/books', bookroutes);


app.listen(port, () => {
    console.log(`Server is listening on port ${port}`);
});
