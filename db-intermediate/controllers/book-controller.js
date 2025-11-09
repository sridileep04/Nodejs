const Author = require('../models/author');
const Book = require('../models/book');

const createAuthor = async (req, res) => {
    try {
        const author = new Author(req.body);
        author.save();
        res.status(200).json({
            success: true,
            data: author,
        });
    } catch (e) {
        console.log("Error in createAuthor", e);
        res.status(500).json({
            success: false,
            message: "Error in createAuthor"
        });
    }
}

const createBook = async (req, res) => {
    try {
        const book = new Book(req.body);
        book.save();
        res.status(200).json({
            success: true,
            message: "created Book",
            data: book,
        });
    } catch (e) {
        console.log("Error in createBook", e);
        res.status(500).json({
            success: false,
            message: "Error in createBook"
        });
    }
}

const getBookWithAuthor = async (req, res) => {
    try {
        const book = await Book.findById(req.params.id).populate('author');
        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not Found",
            });
        }
        res.status(200).json({
            success: true,
            data: book
        });
    } catch (e) {
        console.log("This is a Error in getbookwithauthor-->", e)
        res.status(500).json({
            message: "error in getbookwithauthor"
        })
    }
}



module.exports = { createAuthor, createBook, getBookWithAuthor };