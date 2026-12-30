---
id: CDV-TECH-005
title: 'Lemon Squeezy'
kind: technology
status: current
project: Canal Digital Ventas
stacks: ['Lemon Squeezy']
topics: [general]
language: es
related: []
superseded_by:
sources:
  - path: apps/web/app/api/webhooks/lemon-squeezy/route.ts
    commit: 8422028
  - path: apps/worker/README.md
    commit: e92ef55
---

# Lemon Squeezy

- **Versión:** Servicio externo. Los manifiestos revisados no fijan una versión de SDK.

## Para qué se usa

Procesar el checkout, las notificaciones de pago y las operaciones de conciliación y reembolso.

## Convenciones

- Entregar el cuerpo original del webhook al caso de uso de ingestión y confirmar la recepción después de su aceptación persistente.
- Procesar la liquidación y conciliar los reembolsos en los workers de pagos.

## Qué evitar

- Confirmar una recepción que aún no se ha persistido.
