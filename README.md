# Mailer

Mailer is a background email delivery service built with Bun. It consumes email tasks from RabbitMQ and sends messages through an SMTP server using Nodemailer.

## Features

- Consumes messages from the `mail.send` queue
- Sends plain-text and HTML email content
- Uses Nodemailer for SMTP delivery
- Supports local execution with Bun
- Supports containerized execution with Docker Compose
- Uses a durable RabbitMQ quorum queue

## Requirements

- [Bun](https://bun.sh/) 1.4.5 or newer for local execution
- A reachable SMTP server
- RabbitMQ
- Docker and Docker Compose for containerized execution

## Message Format

Publish a JSON object to the `mail.send` queue:

```json
{
  "from": "No Reply <no-reply@example.com>",
  "to": "client@example.com",
  "subject": "Welcome!",
  "text": "Thank you for registering.",
  "html": "<h1>Welcome!</h1><p>Thank you for registering.</p>"
}
```

The `from`, `to`, `subject`, `text`, and `html` fields are required. The `from` field may contain an email address or a display name and address.

## Local Execution

Install dependencies:

```bash
bun install
```

Provide the SMTP and RabbitMQ settings, then start RabbitMQ and run the service:

```bash
bun run dev
```

The development command enables hot reload.

Start the service without hot reload:

```bash
bun run src/index.ts
```

## Docker Compose

Create the external network used by RabbitMQ, then start the services:

```bash
docker network create rabbitmq-net
docker compose up --build
```

Docker Compose starts:

- the Mailer application;
- RabbitMQ;
- the RabbitMQ Management UI.

Available endpoints:

- RabbitMQ Management UI: `http://localhost:15672`
- AMQP: `localhost:5672`

The Mailer service does not expose an HTTP port.

Stop the services:

```bash
docker compose down
```
