import { Options, ConsumeMessage, Replies } from 'amqplib';
import { Message, isMessage } from '@type/mail';
import { logger } from '@logger/logger';

export class EmailWorker {
    private readonly rmq: ChannelCreator;
    private readonly queue: string;
    private readonly mailer: Mailer;
    private ch: Consumer | null = null;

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

        this.ch.consume(async msg => {
            if (!msg) return;
            const raw = msg.content.toString('utf8');

            try {
                const message = JSON.parse(raw) as unknown;
                if (isMessage(message)) await this.mailer.send(message);
            } catch (err) {
                logger.error(err, 'Invalid JSON in message');
            }
        });
    }

    async close() {
        if (!this.ch) throw new Error('EmailWorker: chanel was not created');
        await this.ch.close();
    }
}

interface ChannelCreator {
    createChanel(queue: string): Promise<Consumer>;
}

interface Consumer {
    consume(onMessage: messageFn, options?: Options.Consume): Promise<Replies.Consume>;
    close(): Promise<void>;
}

interface Mailer {
    send(message: Message): Promise<void>;
}
type messageFn = (msg: ConsumeMessage | null) => Promise<void>;
