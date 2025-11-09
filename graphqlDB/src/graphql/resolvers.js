
const product = require('../models/product');

const resolvers = {
    Query: {
        products: async () => await product.find(),
        product: async (_, { id }) => await product.findById(id),
    },
    Mutation: {
        createProduct: async (_, args) => {
            const newlyCreatedProduct = new product(args);

            return await newlyCreatedProduct.save();
        },
        deleteProduct: async (_, { id }) => {
            const deleted = await product.findByIdAndDelete(id);
            return !!deleted;
        },
        updateProduct: async (_, { id, ...updatedfields }) => {
            return await product.findByIdAndUpdate(id, updatedfields, { new: true });

        }
    }
};


module.exports = resolvers;
