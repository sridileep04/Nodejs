const { error } = require("console");

function delayfn(time){
    return new Promise((resolve)=> setTimeout(resolve,time));
}
console.log("This is the promise start");
delayfn(2000).then(()=> console.log("After 2 seconds"));
console.log("End");

function divfn(num1,num2){
    return new Promise((resolve,reject)=>{
        if (num2 === 0){
            console.log("rejecting");
            reject("can't perform division by Zero");
        } else{
            resolve(num1/num2);
        }
    })
}
divfn(10,0)
.then(result => console.log(result,"res"))
.catch(error => console.log(error,"err"));