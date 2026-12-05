import { AppConfig } from '@config/config';
import { RabbitMQ } from '@queue/rabbitmq';
import { EmailWorker } from '@worker/email.worker';
import { Mailer } from '@worker/mailer';
import { logger } from '@logger/logger';

async function run() {
    try {
        const cfg = new AppConfig();
        const mailer = new Mailer(cfg.smpt);
        const rmq = new RabbitMQ(cfg.rabbitMq);
        const emailWorker = new EmailWorker(rmq, 'mail.send', mailer);

        await rmq.connect();
        await emailWorker.init();

        emailWorker.consume();
    } catch (err) {
        logger.fatal(err, 'unable to connect to RabbitMq');
    }
}

await run();
