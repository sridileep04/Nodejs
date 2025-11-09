const amqp = require('amqplib');
const logger = require('./logger');

let connection = null;
let channel = null;

const EXCHANGE_NAME = 'facebook_events';

async function connectRabbitmq() {
    try {
        connection = await amqp.connect(process.env.RABBITMQ_URL);
        channel = await connection.createChannel();
        await channel.assertExchange(EXCHANGE_NAME, 'topic', { durable: false });
        logger.info('connected to RabbitMQ');
        return channel;
    } catch (e) {
        logger.error("Error in connectRabbitmq", e);
    }
}

async function publishEvent(routingkey, message) {
    if (!channel) {
        await connectRabbitmq()
    }
    channel.publish(EXCHANGE_NAME, routingkey, Buffer.from(JSON.stringify(message)));
    logger.info(`Event Published: ${routingkey}`);
}

async function consumeEvent(routingkey, callback) {
    if (!channel) {
        await connectRabbitmq()
    }
    const q = await channel.assertQueue("", { exclusive: true });
    await channel.bindQueue(q.queue, EXCHANGE_NAME, routingkey)
    channel.consume(q.queue, (msg) => {
        if (msg !== null) {
            const content = JSON.parse(msg.content.toString());
            callback(content);
            channel.ack(msg)
        }
    });
    logger.info(`Subscribed to event : ${routingkey}`);
}
module.exports = { connectRabbitmq, publishEvent, consumeEvent };