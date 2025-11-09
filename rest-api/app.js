const express=require('express');
const app=express();

//Middleware
app.use(express.json());

let books =[
    {
        id:1,
        title:"Book1"
    },
    {
        id:2,
        title:"Book2"
    }
]

app.get("/",(req,res)=>{
    res.json({
        message:"Welcome to api bookstore",
    });
});

app.get('/get',(req,res)=>{
    res.json(books)
});

app.get('/get/:id',(req,res)=>{
    const book=books.find(item=> item.id===parseInt(req.params.id));
    if(book){
        res.status(200).json(book);
    }else{
        res.status(404).json({
            message:"Book not found. Try different ID"
        });
    }
});

app.post('/add',(req,res)=>{
    const newbook={
        id:books.length+1,
        title:`Book${books.length+1}`
    }
    books.push(newbook)
    res.status(200).json({
        data:newbook,
        message:"New Book added successfully"
    })
})

app.put("/update/:id", (req, res) => {
  const findCurrentBook = books.find(
    (bookItem) => bookItem.id === parseInt(req.params.id)
  );
  if (findCurrentBook) {
    findCurrentBook.title = req.body.title || findCurrentBook.title;

    res.status(200).json({
      message: `Book with ID ${req.params.id} updated successfully`,
      data: findCurrentBook,
    });
  } else {
    res.status(404).json({
      message: `Book with ${req.params.id} not found`,
    });
  }
});

app.delete("/delete/:id",(req,res)=>{
    const booksindex=books.findIndex(item=>item.id===parseInt(req.params.id));
    if (booksindex !== -1){
        const deletedbook=books.splice(booksindex,1);
        res.status(200).json({
            message:"Book deleted successfully",
            data:deletedbook[0]
        })
    }else{
        res.status(404).json({
            data:`BookID ${req.params.id} Not found`
        });
    }
})

app.listen(3000,()=>console.log('Listening on port 3000'));
