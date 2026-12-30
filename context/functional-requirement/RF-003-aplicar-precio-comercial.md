---
id: CDV-RF-003
title: 'Aplicar el precio minorista o mayorista que corresponda'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Carrito y pedidos']
language: es
related: []
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: packages/core/src/features/orders/application/use-cases/generate-commercial-order.use-case.ts
    commit: 8d6a3cd
  - path: packages/core/src/features/orders/application/use-cases/generate-commercial-order.use-case.test.ts
    commit: 8d6a3cd
---

# Aplicar el precio minorista o mayorista que corresponda

Al registrar el pedido, el sistema calcula los importes con el precio de catálogo aplicable a la elegibilidad del comprador y a la cantidad total de cada producto.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dado un comprador elegible y un producto con precio mayorista configurado, cuando la cantidad total del producto alcanza el mínimo, entonces el pedido aplica el precio mayorista. _(origen: packages/core/src/features/orders/application/use-cases/generate-commercial-order.use-case.test.ts)_
- Dado un comprador sin elegibilidad o una cantidad inferior al mínimo, cuando se registra el pedido, entonces se aplica el precio minorista. _(origen: packages/core/src/features/orders/application/use-cases/generate-commercial-order.use-case.test.ts)_
