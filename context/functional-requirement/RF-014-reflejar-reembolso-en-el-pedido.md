---
id: CDV-RF-014
title: 'Reflejar el resultado de un reembolso parcial o total en el pedido'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Pagos y reembolsos']
language: es
related: [CDV-RNF-003]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: apps/web/features/orders/components/buyer-order-detail.tsx
    commit: f048c3c
  - path: packages/core/src/features/orders/infrastructure/repositories/postgres-buyer-order-read.repository.ts
    commit: 58dc8ac
  - path: packages/core/src/features/orders/application/use-cases/apply-observed-refund-to-order.use-case.ts
    commit: 8422028
  - path: packages/core/src/features/orders/application/use-cases/cancel-order.use-case.test.ts
    commit: 2dcce9c
---

# Reflejar el resultado de un reembolso parcial o total en el pedido

El detalle del pedido distingue el estado del pago del estado comercial del pedido. Muestra si el pago fue reembolsado parcial o totalmente cuando dispone de esa información.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dado un pago con reembolso parcial confirmado, cuando el comprador consulta el detalle de su pedido, entonces el estado del pago indica que fue reembolsado parcialmente. El pedido conserva su estado comercial. _(origen: apps/web/features/orders/components/buyer-order-detail.tsx)_
- Dado un pedido comercial en un estado elegible y un reembolso confirmado por el importe total del pago, cuando se aplica ese resultado, entonces el pedido pasa a REFUNDED. Una entrega repetida del mismo resultado no vuelve a cambiar el estado ni altera las existencias. _(origen: packages/core/src/features/orders/application/use-cases/cancel-order.use-case.test.ts)_
- Dado un pedido que ya se había cancelado, cuando se aplica el reembolso total, entonces el pedido permanece cancelado y el reembolso queda reflejado en el estado del pago cuando está disponible. _(origen: packages/core/src/features/orders/application/use-cases/apply-observed-refund-to-order.use-case.ts)_
