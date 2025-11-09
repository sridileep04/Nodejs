const { resolve } = require("path");

function delayfn(time){
    return new Promise((resolve)=>{
        setTimeout(resolve,time)
    })
}

async function delayedgreet(name) {
    await delayfn(2000);
    console.log(name);
}
delayedgreet("dk");
console.log("Hi")

async function div(num1,num2) {
    try {
        if(num2 === 0) throw new Error('cant divide by zero');
        return num1 / num2;
    } catch (error) {
        console.error('error',error);
        return null;
    }
}
async function mainfn() {
    console.log(await div(10,20));
    console.log(await div(10,0));
}
mainfn();