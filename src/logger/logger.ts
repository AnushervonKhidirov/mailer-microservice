import pino from 'pino';
import { join } from 'node:path';

const folderPath = join(process.cwd(), 'logs');

const transport = pino.transport({
    targets: [
        {
            target: 'pino/file',
            level: 'fatal',
            options: { destination: join(folderPath, 'fatal.log'), mkdir: true, append: true },
        },
        {
            target: 'pino/file',
            level: 'error',
            options: { destination: join(folderPath, 'error.log'), mkdir: true, append: true },
        },
        {
            target: 'pino/file',
            level: 'warn',
            options: { destination: join(folderPath, 'warn.log'), mkdir: true, append: true },
        },
        {
            target: 'pino/file',
            level: 'info',
        },
    ],
});

export const logger = pino(transport);
