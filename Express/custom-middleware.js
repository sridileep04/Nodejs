const express=require('express');
const app=express();

const requesttimelogger = (req,res,next)=>{
    const timestamp=new Date().toISOString();
    console.log(`${timestamp} from ${req.method} to ${req.url}`);
    next();
};

//app.use(requesttimelogger);

app.get("/",requesttimelogger,(req,res)=>{
    res.send("This is Home Page");
});
app.get("/about",requesttimelogger,(req,res)=>{
    res.send("This is About page");
});
app.listen(3000,()=>{
    console.log("This is listening on 3000");
});