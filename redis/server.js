const redis = require('redis');

const client = redis.createClient({
    host: "localhost",
    port: 6379
});

//event listener
client.on('error', (e) => {
    console.log("Redis client error occured", e);
});

async function testRedisConnection(params) {
    try {
        await client.connect();
        console.log("Connected to redis");

        //set a key and a value
        await client.set("name", "abc");

        //getting the value setted before
        const extractvalue = await client.get('name');
        console.log("name", extractvalue);

        //deleting the value setted before and printing count
        const deletecount = await client.del("name");
        console.log("deleted count", deletecount);

        //printing updated value for that key
        const extractupdatedvalue = await client.get("name");
        console.log("afterdeleting updated value", extractupdatedvalue);

        //setting a count variable and incrementing it
        await client.set('count', '10');
        const increment = await client.incr('count');
        console.log("Increment count", increment);

        //Incrementing it by and printing the value
        const incrementby = await client.incrBy('count', 10);
        console.log("Incremented By", incrementby);

        const decremented = await client.decr('count');
        console.log("decremented value", decremented);

        const decrementedby = await client.decrBy('count', 30);
        console.log('decrementedby 30', decrementedby);

    } catch (error) {
        console.error(error);
    } finally {
        await client.quit();
    }
}
testRedisConnection();