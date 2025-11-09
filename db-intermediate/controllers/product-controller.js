const Product = require('../models/product');
const { all } = require('../routes/product-routes');

const insertSampleProducts = async (req, res) => {
    try {
        const sampleproducts = [
            {
                name: "Laptop",
                category: "Electronics",
                price: 999,
                inStock: true,
                tags: ["computer", "tech"]
            },
            {
                name: "Smartphone",
                category: "Electronics",
                price: 699,
                inStock: true,
                tags: ["mobile", "tech"]

            },
            {
                name: "Headphones",
                category: "Electronics",
                price: 199,
                inStock: true,
                tags: ["audio", "tech"]
            },
            {
                name: "Running shoes",
                category: "Sports",
                price: 99,
                inStock: true,
                tags: ["footwear", "running"]
            }
        ];
        const result = await Product.insertMany(sampleproducts);
        console.log("Products inserted successfully", result.length);
        res.status(201).json({
            success: true,
            message: "Inserted successfully",
            data: `Inserted ${result.length}`
        });

    } catch (e) {
        console.log("some error in insertsampleproducts", e);
        res.status(500).json({
            success: false,
            message: "some error occured in insertsampleproducts"
        });
    }
}

const getallproducts = async (req, res) => {
    try {
        const allproducts = await Product.find({});
        console.log("Products Count", allproducts.length);
        res.status(200).json({
            success: true,
            message: "successfully fetched products",
            data: allproducts
        });
    } catch {
        console.log("some error in getallproducts", e);
        res.status(500).json({
            success: false,
            message: "some error occured in getallproducts"
        });
    }
}

const getProductStats = async (req, res) => {
    try {

        const result = await Product.aggregate([
            //stage 1 //instock is true price is grater than 100
            {
                $match: {
                    inStock: true,
                    price: {
                        $gte: 100
                    }
                }
            },
            //groupby category and print the average and count.
            {
                $group: {
                    _id: "$category",
                    avgPrice: {
                        $avg: "$price"
                    },
                    count: {
                        $sum: 1
                    }
                }
            }
        ]);
        const statscount = result.length;
        console.log("statscount", statscount);
        res.status(200).json({
            success: true,
            data: result,
            count: statscount
        });
    } catch (e) {
        console.log("some error in getproductstats", e);
        res.status(500).json({
            success: false,
            message: "some error occured in getproductstats"
        });
    }
}

const getProductAnalysis = async (req, res) => {
    try {
        const result = await Product.aggregate([
            {
                $match: {
                    category: 'Electronics'
                }
            }, {
                $group: {
                    _id: null,
                    totalRevenue: {
                        $sum: "$price"
                    },
                    averagePrice: {
                        $avg: "$price"
                    },
                    maxProductPrice: {
                        $max: "$price"
                    },
                    minProductPrice: {
                        $min: "$price"
                    }
                }
            }, {
                $project: {
                    _id: 0,
                    totalRevenue: 1,
                    averagePrice: 1,
                    maxProductPrice: 1,
                    minProducePrice: 1,
                    priceRange: {
                        $subtract: ["$maxProductPrice", "$minProductPrice"],
                    }
                }
            }
        ]);

        res.status(200).json({
            success: true,
            message: "Product Analysis success",
            data: result
        });
    } catch (e) {
        console.log("some error in getProductAnalysis", e);
        res.status(500).json({
            success: false,
            message: "some error occured in getProductAnalysis"
        });
    }
}


module.exports = { insertSampleProducts, getallproducts, getProductStats, getProductAnalysis };