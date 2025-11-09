const express = require("express");
const { insertSampleProducts, getallproducts, getProductStats, getProductAnalysis } = require("../controllers/product-controller");


const router = express.Router();

router.post('/add', insertSampleProducts);
router.get('/get', getallproducts);
router.get("/stats", getProductStats);
router.get('/analysis', getProductAnalysis);


module.exports = router; 