import { isMessage } from '@type/mail';
import { IRabbitMq, IRabbitMqChannel } from '@queue/rabbitmq';
import { IMailer } from './mailer';
import { logger } from '../logger/logger';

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
        try {
            this.ch = await this.rmq.createChanel(this.queue);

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
        } catch (err) {
            logger.fatal(err);
        }
    }
}
