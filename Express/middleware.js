const Express=require('express');
const app=Express();

const MyMiddleware=(req,res,next)=>{
    console.log("This is middleware");
    next();
};

app.use(MyMiddleware);

app.get("/",(req,res)=>{
    res.send("This is Home Page");
});
app.get("/about",(req,res)=>{
    res.send("This is About page");
});

app.listen(3000,()=>{
    console.log("Listening on port 3000");
});