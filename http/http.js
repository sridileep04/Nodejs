const { log } = require('console');
const http=require('http');

const server=http.createServer((req,res)=>{
    console.log(req,'req');
    res.writeHead(200, {"Content-Type": "text/plain"});
    res.end("Hii this is http donsajhd module");
});

server.listen(3000, function(){
    console.log("This server is listening on port 3000");
});