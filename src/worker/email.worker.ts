import { Channel, ConsumeMessage } from 'amqplib';
import { Message, isMessage } from '@type/mail';
import { logger } from '@logger/logger';

export class EmailWorker {
    private readonly rmq: ChannelCreator;
    private readonly queue: string;
    private readonly mailer: Mailer;
    private ch: Channel | null = null;

    constructor(rmq: ChannelCreator, queue: string, mailer: Mailer) {
        this.rmq = rmq;
        this.queue = queue;
        this.mailer = mailer;
    }

    async init() {
        try {
            this.ch = await this.rmq.createChanel(this.queue);
        } catch (err) {
            logger.fatal(err);
        }
    }

    consume() {
        if (!this.ch) throw new Error('EmailWorker: chanel was not created');
        this.ch.consume(this.queue, this.messageHandler, { noAck: true });
    }

    async close() {
        if (!this.ch) throw new Error('EmailWorker: chanel was not created');
        await this.ch.close();
    }

    private async messageHandler(msg: ConsumeMessage | null) {
        if (!msg || !this.ch) return;
        const raw = msg.content.toString('utf8');

        try {
            const message = JSON.parse(raw) as unknown;
            if (!isMessage(message)) throw new Error('EmailWorker | wrong message type');
            await this.mailer.send(message);
        } catch (err) {
            logger.error({ errData: err, message: msg });
        }

        this.ch.ack(msg);
    }
}

interface ChannelCreator {
    createChanel(queue: string): Promise<Channel>;
}

interface Mailer {
    send(message: Message): Promise<void>;
}
