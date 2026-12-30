---
id: CDV-HU-033
title: 'Saber que mi pedido se canceló al vencer el plazo de pago'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Pagos y reembolsos']
language: es
related: [CDV-RF-011]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: apps/web/tests/buyer-order-detail.test.tsx
    commit: f048c3c
  - path: packages/core/src/features/orders/application/use-cases/cancel-expired-order.use-case.ts
    commit: 2dcce9c
---

# Saber que mi pedido se canceló al vencer el plazo de pago

- **Como:** comprador
- **Quiero:** Ver en el detalle cuándo un pedido se canceló por vencimiento del plazo de pago
- **Para:** saber si debo hacer un pedido nuevo para continuar la compra. _(origen: context/scope/scope.md)_
- **Prioridad:** importante

## Criterios de aceptación

- Dado que mi intento de pago venció sin cobro y la cancelación ya se aplicó, cuando consulto el detalle, entonces veo el pedido como Cancelado y el vencimiento del pago como motivo.

El detalle muestra el estado Cancelado. Queda pendiente mostrar el vencimiento del pago como motivo de cancelación.
