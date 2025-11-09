const Book = require("../models/books");

const getallbooks = async (req, res) => {
    try {
        const allbooks = await Book.find({});
        if (allbooks?.length > 0) {
            res.status(200).json({
                success: true,
                message: "List of Books",
                data: allbooks
            });
        } else {
            res.status(404).json({
                success: false,
                message: "No books found"
            });
        }
    } catch (e) {
        console.error("Error in getting all the books", e)
        res.status(500).json({
            success: false,
            message: "check logs"
        });
    }
}

const getsinglebookbyid = async (req, res) => {
    try {
        const currentbookid = req.params.id;
        const currentbook = await Book.findById(currentbookid);

        if (!currentbook) {
            res.status(404).json({
                success: false,
                message: "Book with current Id not found"
            });
        }
        res.status(200).json({
            success: true,
            data: currentbook
        })
    } catch (e) {
        console.error("There is a error in getingbook by ID", e);
        res.status(500).json({
            success: false,
            message: "check logs"
        });
    }
}

const addnewbook = async (req, res) => {
    try {
        const newbookformdata = req.body;
        const newlycreatedbook = await Book.create(newbookformdata);
        if (newlycreatedbook) {
            res.status(201).json({
                success: true,
                message: "Book added successfully",
                data: newlycreatedbook
            });
        }

    } catch (e) {
        console.log("Add New Book Error", e);
        res.status(500).json({
            success: false,
            message: "check logs"
        });
    }
}

const updateebook = async (req, res) => {
    try {
        const updatedbookformdata = req.body;
        const updatedbook = await Book.findByIdAndUpdate(req.params.id, updatedbookformdata, {
            new: true,
        });
        if (!updatedbook) {
            return res.status(404).json({
                success: false,
                message: "Book is not found with this id"
            });
        }
        res.status(200).json({
            success: true,
            message: "Book Updated Successfully",
            data: updatedbook
        });

    } catch (e) {
        console.log("Update Book Error", e);
        res.status(500).json({
            success: false,
            message: "check logs"
        });
    }
}

const deletebook = async (req, res) => {
    try {
        const getdeletebookid = req.params.id;
        const deletedbook = await Book.findByIdAndDelete(getdeletebookid);
        if (!deletedbook) {
            return res.status(404).json({
                success: false,
                message: "Book is not found with this id"
            });
        }
        return res.status(200).json({
            success: true,
            data: deletedbook
        });
    } catch (e) {
        console.error("Deleting book error", e)
    }
}

module.exports = {
    getallbooks,
    getsinglebookbyid,
    addnewbook,
    updateebook,
    deletebook
};