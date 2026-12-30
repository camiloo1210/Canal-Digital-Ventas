---
id: CDV-HU-034
title: 'Consultar si el pago de mi pedido se reembolsó parcial o totalmente'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Pagos y reembolsos']
language: es
related: [CDV-RF-014]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: apps/web/features/orders/components/buyer-order-detail.tsx
    commit: f048c3c
  - path: packages/core/src/features/orders/infrastructure/repositories/postgres-buyer-order-read.repository.ts
    commit: 58dc8ac
---

# Consultar si el pago de mi pedido se reembolsó parcial o totalmente

- **Como:** comprador
- **Quiero:** Distinguir en el detalle del pedido si se devolvió una parte o la totalidad del cobro
- **Para:** saber si aún queda parte de mi pago sin devolver. _(origen: context/scope/scope.md)_
- **Prioridad:** importante

## Criterios de aceptación

- Dado que parte del pago de mi pedido se devolvió, cuando consulto el detalle, entonces el estado del pago indica Reembolsado parcialmente y el estado comercial del pedido sigue visible por separado.
- Dado que se devolvió el total del cobro y el pedido está cancelado, cuando consulto el detalle, entonces veo que el pago fue reembolsado y que el pedido sigue cancelado.
