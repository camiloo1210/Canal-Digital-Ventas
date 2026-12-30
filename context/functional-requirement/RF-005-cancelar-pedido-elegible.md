---
id: CDV-RF-005
title: 'Cancelar un pedido propio elegible y restituir existencias'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Carrito y pedidos']
language: es
related: [CDV-RNF-002]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: packages/core/src/features/orders/application/use-cases/cancel-order.use-case.ts
    commit: 2dcce9c
  - path: packages/core/src/features/orders/application/use-cases/cancel-order.use-case.test.ts
    commit: 2dcce9c
---

# Cancelar un pedido propio elegible y restituir existencias

El comprador puede cancelar un pedido propio en CONFIRMED o PROCESSING cuando aún no se ha cobrado, sujeto al estado del pago. La cancelación devuelve las unidades comprometidas al inventario.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dado un pedido propio en CONFIRMED o PROCESSING sin pago registrado o con estado de pago pendiente, fallido o vencido sin cobro en espera de conciliación, cuando el comprador lo cancela, entonces el pedido queda en CANCELLED y se restituyen las existencias comprometidas. _(origen: persona)_
- Dado un pedido ajeno, un pedido enviado o entregado, o un pedido con un pago ya cobrado, cuando se solicita la cancelación directa, entonces se rechaza y no se modifica el inventario. _(origen: persona)_
