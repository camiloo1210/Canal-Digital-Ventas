---
id: CDV-RF-011
title: 'Vencer los intentos de pago impagos y liberar las existencias comprometidas'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Pagos y reembolsos']
language: es
related: [CDV-RNF-002]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: packages/core/src/features/orders/application/use-cases/cancel-expired-order.use-case.ts
    commit: 2dcce9c
  - path: packages/core/src/features/orders/application/use-cases/cancel-order.use-case.test.ts
    commit: 2dcce9c
---

# Vencer los intentos de pago impagos y liberar las existencias comprometidas

Si un intento de pago vence sin cobro y el pedido sigue confirmado, el sistema cancela el pedido elegible y devuelve las unidades comprometidas al inventario.

- **Prioridad:** imprescindible
- **Estado:** parcial

La cancelación y la restitución de existencias están implementadas. Queda pendiente mostrar al comprador el vencimiento del pago como motivo de la cancelación, según CDV-HU-033.

## Criterios de aceptación

- Dado un pedido confirmado cuyo intento de pago venció sin cobro, cuando se aplica el vencimiento correspondiente, entonces el pedido se cancela y las existencias comprometidas se restituyen en la misma operación. _(origen: packages/core/src/features/orders/application/use-cases/cancel-expired-order.use-case.ts)_
- Dado un vencimiento cuya cancelación ya fue aplicada o reclamada por otro proceso, cuando se vuelve a procesar, entonces no se restituyen existencias por segunda vez. _(origen: packages/core/src/features/orders/application/use-cases/cancel-order.use-case.test.ts)_
