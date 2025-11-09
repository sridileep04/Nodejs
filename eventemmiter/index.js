const event=require('events');
const firstemitter= new event();

firstemitter.on('greet',(name)=>{
    console.log(`Hello ${name}`);
});

firstemitter.emit('greet',"dk");