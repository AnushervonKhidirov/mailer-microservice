const DEFAULT_PROTOCOL = 'amqp';
const DEFAULT_HOST = 'localhost';
const DEFAULT_PORT = 5672;

export class RabbitMQConfig {
    readonly protocol: string;
    readonly host: string;
    readonly port: number;
    readonly user: string;
    readonly password: string;

    constructor() {
        if (!Bun.env.RABBITMQ_USER) throw new Error('username for RabbitMQ was not provided');
        if (!Bun.env.RABBITMQ_PASS) throw new Error('password for RabbitMQ was not provided');

        this.protocol = Bun.env.RABBITMQ_PROTOCOL ?? DEFAULT_PROTOCOL;
        this.host = Bun.env.RABBITMQ_HOST ?? DEFAULT_HOST;
        this.port = Bun.env.RABBITMQ_PORT ? Number.parseInt(Bun.env.RABBITMQ_PORT) : DEFAULT_PORT;
        this.user = Bun.env.RABBITMQ_USER;
        this.password = Bun.env.RABBITMQ_PASS;
    }
}
