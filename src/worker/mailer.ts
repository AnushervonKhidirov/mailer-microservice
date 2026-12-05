import { createTransport, Mail, NodemailerError } from 'nodemailer';
import { SmtpConfig } from '@config/smtp';
import { Message } from '@type/mail';
import { logger } from '@logger/logger';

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
            logger.info('Message sent: ' + info.messageId);

            if (info.rejected && info.rejected.length > 0) {
                logger.warn('Some recipients were rejected: ' + info.rejected.join(', '));
            }
        } catch (err) {
            if (isNodemailerError(err)) {
                let errorMessage: string;

                switch (err.code) {
                    case 'ECONNECTION':
                    case 'ETIMEDOUT':
                        errorMessage = 'Network error: ' + err.message;
                        break;
                    case 'EAUTH':
                        errorMessage = 'Authentication failed: ' + err.message;
                        break;
                    case 'EENVELOPE':
                        errorMessage =
                            'Invalid envelope: ' + err.message + '. Rejected: ' + (err.rejected || []).join(', ');
                        break;
                    default:
                        errorMessage = 'Send failed: ' + err.message;
                }

                logger.error(errorMessage);
            } else {
                logger.error(err, 'Error while sending an email');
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
