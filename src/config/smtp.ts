const DEFAULT_HOST = 'smtp.gmail.com';
const DEFAULT_PORT = 587;

export class SmtpConfig {
    readonly host: string;
    readonly port: number;
    readonly secure: boolean;
    readonly user: string;
    readonly password: string;

    constructor() {
        if (!Bun.env.SMTP_USER) throw new Error('username for SMTP was not provided');
        if (!Bun.env.SMTP_PASS) throw new Error('password for SMTP was not provided');

        this.host = Bun.env.SMTP_HOST ?? DEFAULT_HOST;
        this.port = Bun.env.SMTP_PORT ? Number.parseInt(Bun.env.SMTP_PORT) : DEFAULT_PORT;
        this.secure = Bun.env.SMTP_SECURE === 'true';
        this.user = Bun.env.SMTP_USER;
        this.password = Bun.env.SMTP_PASS;
    }
}
