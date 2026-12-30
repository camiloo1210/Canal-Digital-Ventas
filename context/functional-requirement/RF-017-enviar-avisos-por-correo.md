---
id: CDV-RF-017
title: 'Enviar avisos de pedido por correo'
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
  - path: packages/core/src/features/notifications/application/deliver-order-notification.use-case.test.ts
    commit: 1f067b0
  - path: packages/core/src/features/notifications/application/deliver-merchant-notifications.use-case.test.ts
    commit: 8422028
---

# Enviar avisos de pedido por correo

El sistema envía los avisos de pedido por correo al comprador y a los destinatarios autorizados de la tienda según el tipo de evento.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dado un evento de pedido admitido para el comprador y un destinatario válido, cuando se procesa el evento, entonces el sistema envía el aviso al comprador correspondiente. Por repeticiones del evento no vuelve a enviar un aviso que ya se completó. _(origen: packages/core/src/features/notifications/application/deliver-order-notification.use-case.test.ts)_
- Dado un evento de confirmación, pago o cancelación que corresponde a la tienda, cuando se procesa el aviso para el comercio, entonces se envía a sus destinatarios activos y se registra por separado el resultado de cada entrega. _(origen: packages/core/src/features/notifications/application/deliver-merchant-notifications.use-case.test.ts)_
