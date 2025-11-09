require('dotenv').config();
const express = require('express');
const connecttodb = require('./database/db');
const authroutes = require('./routes/auth-routes');
const homeroutes = require('./routes/home-routes');
const adminroutes = require('./routes/admin-routes');
const getallroutes = require('./routes/get-all');
const uploadimageroutes = require('./routes/image-routes');


connecttodb();

const app = express();
const PORT = process.env.PORT || 3000;

//middleware
app.use(express.json());

app.use('/api/auth/', authroutes);
app.use('/api/home', homeroutes);
app.use('/api/admin', adminroutes);
app.use('/api/', getallroutes);
app.use('/api/image', uploadimageroutes);

app.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});
