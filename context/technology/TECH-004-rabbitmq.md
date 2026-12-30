---
id: CDV-TECH-004
title: 'RabbitMQ'
kind: technology
status: current
project: Canal Digital Ventas
stacks: ['RabbitMQ']
topics: [general]
language: es
related: []
superseded_by:
sources:
  - path: packages/core/package.json
    commit: cebee75
  - path: apps/worker/README.md
    commit: e92ef55
---

# RabbitMQ

- **Versión:** Cliente AMQP `amqplib` declarado como ^0.10.9. El broker se configura en el entorno de despliegue.

## Para qué se usa

Distribuir eventos de órdenes y pagos a los workers que los consumen.

## Convenciones

- Grabar el evento en el outbox en la misma transacción que el cambio comercial. Publicarlo desde el worker y esperar la confirmación del broker.
- Mantener el identificador del outbox como `messageId`. Al incorporar un evento, actualizar sus rutas de relay y la lista de tipos correspondiente.

## Qué evitar

- Publicar directamente desde la aplicación web.
