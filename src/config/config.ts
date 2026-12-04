import { RabbitMQConfig } from './rabbit-mq';
import { SmtpConfig } from './smtp';

enum AppEnvValue {
    DEV = 'dev',
    STAGE = 'state',
    PROD = 'prod',
}

type AppEnv = AppEnvValue.DEV | AppEnvValue.STAGE | AppEnvValue.PROD;

function isAppEnv(value: string | undefined = AppEnvValue.DEV): value is AppEnv {
    const availableAppEnv: string[] = [AppEnvValue.DEV, AppEnvValue.STAGE, AppEnvValue.PROD];
    return availableAppEnv.includes(value);
}

export class AppConfig {
    readonly env: AppEnv;
    readonly rabbitMq: RabbitMQConfig;
    readonly smpt: SmtpConfig;

    constructor() {
        this.env = isAppEnv(Bun.env.APP_ENV) ? Bun.env.APP_ENV : AppEnvValue.DEV;

        this.rabbitMq = new RabbitMQConfig();
        this.smpt = new SmtpConfig();
    }
}
