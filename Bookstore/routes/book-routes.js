const express = require('express');
const { getallbooks, getsinglebookbyid, updateebook, deletebook, addnewbook } = require("../controllers/book-controller");

const router = express.Router();
const app = express();

router.get("/get", getallbooks);
router.get("/get/:id", getsinglebookbyid);
router.post('/add', addnewbook);
router.put('/update/:id', updateebook);
router.delete('/delete/:id', deletebook);

module.exports = router;