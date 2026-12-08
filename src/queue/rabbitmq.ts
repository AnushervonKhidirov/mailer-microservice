import { connect, ChannelModel, Options, Channel } from 'amqplib';
import { RabbitMQConfig } from '@config/rabbit-mq';

export class RabbitMQ {
    private readonly cfg: Options.Connect;
    private conn: ChannelModel | null = null;

    constructor(cfg: RabbitMQConfig) {
        this.cfg = {
            protocol: cfg.protocol,
            hostname: cfg.host,
            port: cfg.port,
            username: cfg.user,
            password: cfg.password,
        };
    }

    async connect() {
        if (this.conn) throw new Error('RabbitMQ: connection already exist');
        this.conn = await connect(this.cfg);
    }

    async createChanel(queue: string): Promise<Channel> {
        if (!this.conn) throw new Error('RabbitMQ: create connection first');

        const ch = await this.conn.createChannel();
        ch.assertQueue(queue, { durable: true, arguments: { 'x-queue-type': 'quorum' } });
        return ch;
    }

    async close() {
        if (this.conn) await this.conn.close();
    }
}
