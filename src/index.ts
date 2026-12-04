import { AppConfig } from '@config/config';
import { RabbitMQ } from '@queue/rabbitmq';
import { EmailWorker } from '@worker/email.worker';
import { Mailer } from '@worker/mailer';

const cfg = new AppConfig();
const mailer = new Mailer(cfg.smpt)
const rmq = new RabbitMQ(cfg.rabbitMq);
const emailWorker = new EmailWorker(rmq, 'mail.send', mailer);

async function run() {
    try {
        await rmq.connect();
    } catch (err) {
        return;
    }

    await emailWorker.consume();
}

function stop() {
    rmq.close();
}

await run();
