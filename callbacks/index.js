const fs=require('fs');
function person(name,callfn){
    callfn();
    console.log(`Hello ${name}`);
}
function abc(){
    console.log("abc");
}
person("dk",abc);

fs.readFile('in.txt','utf8',(err,data)=>{
    if(err){
        console.error("Error in reading file .",err)
        return
    }
    else{
        console.log(data);
    }
    const modified=data.toUpperCase();
    
    fs.writeFile('up.txt', modifyFileData,(err)=>{
        if(err){
            console.log(err);
            return;
        }
    })
});
