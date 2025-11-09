const http=require('http');
const server=http.createServer(function(req,res){
    const url=req.url;
    if (url === "/"){
        res.end("This is the Home Page");
    }else if (url === '/pro'){
        res.end("This is projects page");
    }else{
        res.writeHead(404,{"Content-Type":"text/plain"});
        res.end("Page not found!");
    }
});
server.listen(3000,()=>{
    console.log('This is listening on port 3000');
});