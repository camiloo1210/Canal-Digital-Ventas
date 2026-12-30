---
id: CDV-HU-037
title: 'Recibir avisos de mi pedido por correo'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Logística y notificaciones']
language: es
related: [CDV-RF-017]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: packages/core/src/features/notifications/application/deliver-order-notification.use-case.test.ts
    commit: 1f067b0
---

# Recibir avisos de mi pedido por correo

- **Como:** comprador
- **Quiero:** recibir por correo los avisos de los cambios admitidos de mi pedido
- **Para:** enterarme de avances de la compra aunque no tenga abierto el detalle. _(origen: context/scope/scope.md)_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado un pedido propio con correo de contacto válido, cuando se procesa el aviso de que se envió, entonces el aviso se dirige a mi correo.
- Dado un aviso de envío que ya se entregó, cuando se repite el mismo evento, entonces no recibo otro correo por ese aviso.
