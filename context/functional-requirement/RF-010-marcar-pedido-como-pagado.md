---
id: CDV-RF-010
title: 'Marcar el pedido como pagado cuando se corrobora el cobro'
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
  - path: packages/core/src/features/orders/application/use-cases/mark-order-paid.use-case.ts
    commit: 8422028
  - path: packages/core/src/features/orders/application/use-cases/cancel-order.use-case.test.ts
    commit: 2dcce9c
---

# Marcar el pedido como pagado cuando se corrobora el cobro

El sistema refleja el cobro corroborado en el pedido al que pertenece. Un pedido confirmado pasa a PAID cuando el pago correspondiente reúne las condiciones de liquidación.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dado un pedido en CONFIRMED y un pago liquidado y corroborado para ese pedido, cuando se aplica el evento de cobro, entonces el pedido cambia a PAID. _(origen: persona)_
- Dado un evento que identifica otro pago o un importe que no corresponde al pedido, cuando se intenta aplicar, entonces el estado del pedido permanece igual. _(origen: packages/core/src/features/orders/application/use-cases/mark-order-paid.use-case.ts)_
- Dado un cobro que ya se aplicó al pedido, cuando se reprocesa el mismo evento, entonces se conserva el resultado sin aplicar otro cambio comercial. _(origen: packages/core/src/features/orders/application/use-cases/cancel-order.use-case.test.ts)_
