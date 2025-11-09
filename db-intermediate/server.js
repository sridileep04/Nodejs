require("dotenv").config();
const express = require("express");
const mongoose = require('mongoose');
const productroutes = require("./routes/product-routes");
const bookroutes = require('./routes/book-routes');

const app = express();
mongoose.connect(process.env.MONGO_URI)
    .then(() => { console.log("mongoDB connected") })
    .catch((e) => {
        console.log("MongoDB connection Error", e);
    });


app.use(express.json());
app.use('/products', productroutes);
app.use('/reference', bookroutes);


app.listen(process.env.PORT, () => {
    console.log(`Server is listening on port ${process.env.PORT}`);
});
