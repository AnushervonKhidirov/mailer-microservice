import { isMessage } from '@type/mail';
import { IRabbitMq, IRabbitMqChannel } from '@queue/rabbitmq';
import { IMailer } from './mailer';

export class EmailWorker {
    private readonly rmq: IRabbitMq;
    private readonly queue: string;
    private readonly mailer: IMailer;
    private ch: IRabbitMqChannel | null = null;

    constructor(rmq: IRabbitMq, queue: string, mailer: IMailer) {
        this.rmq = rmq;
        this.queue = queue;
        this.mailer = mailer;
    }

    async consume() {
        this.ch = await this.rmq.createChanel(this.queue);

        this.ch.consume(async msg => {
            if (!msg) return;
            const raw = msg.content.toString('utf8');

            try {
                const message = JSON.parse(raw) as unknown;
                if (isMessage(message)) await this.mailer.send(message);
            } catch (err) {
                console.error('Invalid JSON in message:', err);
            }
        });
    }
}
