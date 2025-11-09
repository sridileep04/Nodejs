const redis = require('redis');

const client = redis.createClient({
    host: "localhost",
    port: "6379"
});
client.on('Error Connection', (e) => {
    console.log("redis connection error", e);
});

async function pubsub() {
    try {
        await client.connect();

        const subscriber = client.duplicate();//create new client ->share same connection
        await subscriber.connect();//connect to redis server from subscriber
        await subscriber.subscribe('dummy-channel', (message, channel) => {
            console.log(`Received message from ${channel}:${message}`);
        });
        //publish message to the dummy server
        await client.publish('dummy-channel', 'some message from publisher');
        await client.publish('dummy-channel', 'New message again from publisher');

        await new Promise((resolve) => {
            setTimeout(resolve, 2000);
        });


        await subscriber.unsubscribe('dummy-channel');
        await subscriber.quit();

        //pipelining and transactions
        const multi = client.multi();
        multi.set("tr1", "value1");
        multi.set('tr2', "value2");
        multi.get('tr1');
        multi.get('tr2');
        const result = await multi.exec();
        console.log(result);

        //Performance
        console.log("Performance test");
        console.time("without pipelining");

        for (let i = 0; i < 100; i++) {
            await client.set(`user${i}`, `user_value${i}`);
        }

        console.timeEnd("without pipelining");

        console.time("with pipelining");
        const bigPipeline = client.multi();

        for (let i = 0; i < 100; i++) {
            bigPipeline.set(`user_pipeline_key${i}`, `user_pipeline_value${i}`);
        }

        await bigPipeline.exec();

        console.timeEnd("with pipelining");
    } catch (error) {
        console.log("Error in pubsub", error);
    } finally {
        client.quit();
    }
}
pubsub();