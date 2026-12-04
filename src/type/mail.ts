export type Message = {
    from: string;
    to: string;
    subject: string;
    text: string;
    html: string;
};

export function isMessage(msg: unknown): msg is Message {
    if (!msg || typeof msg !== 'object') return false;
    return 'from' in msg && 'to' in msg && 'subject' in msg && 'text' in msg && 'html' in msg;
}
