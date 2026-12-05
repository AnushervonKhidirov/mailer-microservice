import { AppConfig } from '@config/config';
import { RabbitMQ } from '@queue/rabbitmq';
import { EmailWorker } from '@worker/email.worker';
import { Mailer } from '@worker/mailer';
import { logger } from '@logger/logger';

async function run() {
    let isShuttingDown = false;

    try {
        const cfg = new AppConfig();
        const mailer = new Mailer(cfg.smpt);
        const rmq = new RabbitMQ(cfg.rabbitMq);
        const emailWorker = new EmailWorker(rmq, 'mail.send', mailer);

        await rmq.connect();
        await emailWorker.init();

        emailWorker.consume();

        // graceful shutdown
        return async function (signal: string, exitCode: number) {
            if (isShuttingDown) return;
            isShuttingDown = true;

            logger.info(`Received ${signal}. Starting graceful shutdown`);

            await emailWorker.close();
            logger.info(`${signal} | Channel closed`);

            await rmq.close();
            logger.info(`${signal} | RabbitMQ closed`);

            process.exit(exitCode);
        };
    } catch (err) {
        logger.fatal(err, 'unable to connect to RabbitMq');
        return shutdownDefault;
    }
}

function shutdownDefault(signal: string, exitCode: number) {
    logger.info(`Received ${signal}. Starting graceful shutdown`);
    process.exit(exitCode);
}

const shutdown = (await run()) ?? shutdownDefault;

process.on('SIGTERM', () => shutdown('SIGTERM', 0));
process.on('SIGINT', () => shutdown('SIGINT', 0));
