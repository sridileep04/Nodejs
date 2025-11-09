const redis = require('redis');

const client = redis.createClient({
    host: "localhost",
    port: "6379"
});
client.on("error", (e) => {
    console.log("Error in connecting to Redis", error);
});

async function redisds() {
    try {
        client.connect();
        //String -> SET, GET, MSET, MGET

        await client.set("user:name", "a");
        const name = await client.get("user:name");
        console.log(name);

        await client.mSet(["user:email", "a@gmail.com", "user:age", "20", "user:country", "in"]);
        const [email, age, country] = await client.mGet(["user:email", "user:age", "user:country"]);
        console.log(email, age, country);

        //Lists ->LPUSH, RPUSH, LRANGE, LPOP, RPOP
        await client.lPush('notes', ['note1', 'note2', 'note3']);
        const extractnotes = await client.lRange('notes', 0, -1);
        console.log('lPush', extractnotes);

        await client.rPush('note', ['note1', 'note2', 'note3']);
        const extractnoterpush = await client.lRange('note', 0, - 1);
        console.log('rPush', extractnoterpush);

        const firstpop = await client.lPop('notes');
        console.log('firstpop', firstpop);

        //sets -> SADD, SMEMBERS, SISMEMBER, SREM
        await client.SADD('set', ['a', 'b', 'c']);
        const extractset = await client.SMEMBERS('set');
        console.log("set", extractset);

        // sets -> SADD, SMEMBERS, SISMEMBER, SREM
        await client.sAdd("user:nickName", ["john", "varun", "xyz"]);
        const extractUserNicknames = await client.sMembers("user:nickName");

        console.log(extractUserNicknames);

        const isVarunIsOneOfUserNickName = await client.sIsMember(
            "user:nickName",
            "varun"
        );
        console.log(isVarunIsOneOfUserNickName);

        await client.sRem("user:nickName", "xyz");

        const getUpdatedUserNickNames = await client.sMembers("user:nickName");
        console.log(getUpdatedUserNickNames);

        //sorted sets
        //ZADD, ZRANGE, ZRANK, ZREM

        await client.zAdd("cart", [
            {
                score: 100,
                value: "Cart 1",
            },
            {
                score: 150,
                value: "Cart 2",
            },
            {
                score: 10,
                value: "Cart 3",
            },
        ]);

        const getCartItems = await client.zRange("cart", 0, -1);
        console.log(getCartItems);

        const extractAllCartItemsWithScore = await client.zRangeWithScores(
            "cart",
            0,
            -1
        );
        console.log(extractAllCartItemsWithScore);

        const cartTwoRank = await client.zRank("cart", "Cart 2");
        console.log(cartTwoRank);

        //hashes -> HSET, HGET, HGETALL, HDEL

        await client.hSet("product:1", {
            name: "Product 1",
            description: "product one description",
            rating: "5",
        });

        const getProductRating = await client.hGet("product:1", "rating");
        console.log(getProductRating);

        const getProductDetails = await client.hGetAll("product:1");
        console.log(getProductDetails);

        await client.hDel("product:1", "rating");

        const updatedProductDetails = await client.hGetAll("product:1");
        console.log(updatedProductDetails);

    } catch (error) {
        console.log("Error in redisds", error);
    } finally {
        client.quit();
    }
}

redisds();