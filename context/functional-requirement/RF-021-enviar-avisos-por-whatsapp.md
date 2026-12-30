---
id: CDV-RF-021
title: 'Enviar avisos de pedido por WhatsApp mediante Kivi'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Logística y notificaciones']
language: es
related: [CDV-RNF-004]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: packages/core/src/features/kivi/application/use-cases/deliver-kivi-order-notification.use-case.test.ts
    commit: 1f067b0
  - path: packages/core/src/features/kivi/application/use-cases/configure-kivi-notifications.use-case.test.ts
    commit: 3c612cc
---

# Enviar avisos de pedido por WhatsApp mediante Kivi

El sistema remite a Kivi los avisos de pedido admitidos para tiendas que tienen habilitada la entrega por WhatsApp. Los reintentos conservan la identidad del aviso.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dado un aviso de pedido admitido y una tienda con conexión a Kivi y WhatsApp habilitado para avisos, cuando se procesa el evento, entonces Kivi recibe el aviso asociado al pedido. Si la tienda no tiene conexión, se omite el envío. _(origen: packages/core/src/features/kivi/application/use-cases/deliver-kivi-order-notification.use-case.test.ts)_
- Dado un fallo recuperable de Kivi, cuando se reintenta el envío, entonces el aviso conserva el mismo identificador de evento. _(origen: packages/core/src/features/kivi/application/use-cases/deliver-kivi-order-notification.use-case.test.ts)_
