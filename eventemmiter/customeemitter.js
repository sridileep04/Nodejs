const event=require('events');
const { EventEmitter } = require('stream');
class MyCustomEmitter extends EventEmitter{
    constructor(){
        super();
        this.greeting='Hello';
    }
    greet(name){
        this.emit('greeting',`${this.greeting}, ${name}`);
    }
}

const myCustomEmitter = new MyCustomEmitter();
MyCustomEmitter.on('greeting',(input)=>{
    console.log(`Greeting event`,input);
});

MyCustomEmitter.greet("dk");