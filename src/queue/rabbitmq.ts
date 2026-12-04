import { connect, ChannelModel, Options, Channel, ConsumeMessage, Replies } from 'amqplib';
import { RabbitMQConfig } from '@config/rabbit-mq';
import { Message } from '@type/mail';

export class RabbitMQ implements IRabbitMq {
    private readonly cfg: RabbitMQConfig;
    private conn: ChannelModel | null = null;

    constructor(cfg: RabbitMQConfig) {
        this.cfg = cfg;
    }

    async connect() {
        if (this.conn) throw new Error('connection already exist');

        const options = {
            protocol: this.cfg.protocol,
            hostname: this.cfg.host,
            port: this.cfg.port,
            username: this.cfg.user,
            password: this.cfg.password,
        };

        this.conn = await connect(options);
    }

    async createChanel(queue: string): Promise<IRabbitMqChannel> {
        if (!this.conn) throw new Error('create connection first');

        const ch = new RabbitMqChannel(queue);
        await ch.create(this.conn, { durable: true, arguments: { 'x-queue-type': 'quorum' } });

        return ch;
    }

    async close() {
        if (this.conn) await this.conn.close();
    }
}

export interface IRabbitMq {
    connect(): Promise<void>;
    createChanel(queue: string): Promise<IRabbitMqChannel>;
    close(): Promise<void>;
}

export class RabbitMqChannel implements IRabbitMqChannel {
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
        if (!this.ch) throw new Error('channel was not created');

        const message = JSON.stringify(msg);
        this.ch.sendToQueue(this.queue, Buffer.from(message));
    }

    async consume(onMessage: (msg: ConsumeMessage | null) => Promise<void>, options?: Options.Consume) {
        if (!this.ch) throw new Error('channel was not created');
        return await this.ch.consume(this.queue, onMessage, options);
    }

    async close() {
        if (this.ch) await this.ch.close();
    }
}

export interface IRabbitMqChannel {
    produce(msg: Message): void;
    consume(onMessage: (msg: ConsumeMessage | null) => Promise<void>, options?: Options.Consume): Promise<Replies.Consume>;
    close(): Promise<void>;
}
