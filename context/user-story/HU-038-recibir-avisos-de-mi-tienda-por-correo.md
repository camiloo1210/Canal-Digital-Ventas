---
id: CDV-HU-038
title: 'Recibir avisos de pedidos de mi tienda por correo'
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
  - path: packages/core/src/features/notifications/application/deliver-merchant-notifications.use-case.test.ts
    commit: 8422028
---

# Recibir avisos de pedidos de mi tienda por correo

- **Como:** integrante del personal de tienda registrado como destinatario de avisos
- **Quiero:** recibir por correo los avisos de confirmación, pago o cancelación de pedidos de mi tienda
- **Para:** saber qué pedidos requieren atención sin tener abierto el panel. _(origen: context/scope/scope.md)_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado que figuro como destinatario activo de una tienda, cuando se registra el pago o la cancelación de uno de sus pedidos, entonces recibo el aviso correspondiente al cambio.
- Dado que otro destinatario de mi tienda ya recibió el aviso de un pedido y mi entrega sigue pendiente, cuando se procesa nuevamente el evento, entonces se intenta mi entrega sin reenviar el aviso completado del otro destinatario.
