import { connect, ChannelModel, Options, Channel, ConsumeMessage } from 'amqplib';
import { RabbitMQConfig } from '@config/rabbit-mq';
import { Message } from '@type/mail';

export class RabbitMQ {
    private readonly cfg: RabbitMQConfig;
    private conn: ChannelModel | null = null;

    constructor(cfg: RabbitMQConfig) {
        this.cfg = cfg;
    }

    async connect() {
        if (this.conn) throw new Error('RabbitMQ: connection already exist');

        const options = {
            protocol: this.cfg.protocol,
            hostname: this.cfg.host,
            port: this.cfg.port,
            username: this.cfg.user,
            password: this.cfg.password,
        };

        this.conn = await connect(options);
    }

    async createChanel(queue: string): Promise<RabbitMqChannel> {
        if (!this.conn) throw new Error('RabbitMQ: create connection first');

        const ch = new RabbitMqChannel(queue);
        await ch.create(this.conn, { durable: true, arguments: { 'x-queue-type': 'quorum' } });

        return ch;
    }

    async close() {
        if (this.conn) await this.conn.close();
    }
}


export class RabbitMqChannel {
    private readonly queue: string;
    private ch: Channel | null = null;

    constructor(queue: string) {
        this.queue = queue;
    }

    async create(conn: ChannelModel, options: Options.AssertQueue) {
        this.ch = await conn.createChannel();
        this.ch.assertQueue(this.queue, options);
        return this.ch;
    }

    produce(msg: Message) {
        if (!this.ch) throw new Error('RabbitMqChannel: channel was not created');

        const message = JSON.stringify(msg);
        this.ch.sendToQueue(this.queue, Buffer.from(message));
    }

    async consume(onMessage: (msg: ConsumeMessage | null) => Promise<void>, options?: Options.Consume) {
        if (!this.ch) throw new Error('RabbitMqChannel: channel was not created');
        return await this.ch.consume(this.queue, onMessage, options);
    }

    async close() {
        if (this.ch) await this.ch.close();
    }
}

