import { createTransport, Mail, NodemailerError } from 'nodemailer';
import { SmtpConfig } from '@config/smtp';
import { Message } from '@type/mail';

export class Mailer implements IMailer {
    private readonly transporter: Mail;

    constructor(cfg: SmtpConfig) {
        this.transporter = createTransport({
            host: cfg.host,
            port: cfg.port,
            secure: cfg.secure,
            auth: {
                user: cfg.user,
                pass: cfg.password,
            },
        });
    }

    async send(message: Message) {
        try {
            const info = await this.transporter.sendMail(message);
            console.log('Message sent:', info.messageId);

            if (info.rejected && info.rejected.length > 0) {
                console.warn('Some recipients were rejected:', info.rejected);
            }
        } catch (err) {
            if (isNodemailerError(err)) {
                switch (err.code) {
                    case 'ECONNECTION':
                    case 'ETIMEDOUT':
                        console.error('Network error - retry later:', err.message);
                        break;
                    case 'EAUTH':
                        console.error('Authentication failed:', err.message);
                        break;
                    case 'EENVELOPE':
                        console.error('Invalid envelope:', err.message, err.rejected || []);
                        break;
                    default:
                        console.error('Send failed:', err.message);
                }
            } else {
                console.error('Unknown error:', err);
            }
        }
    }
}

export interface IMailer {
    send(message: Message): Promise<void>;
}

function isNodemailerError(err: unknown): err is NodemailerError {
    if (!err || typeof err != 'object') return false;
    return 'code' in err && 'message' in err;
}
