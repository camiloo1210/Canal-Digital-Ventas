---
id: CDV-HU-030
title: 'Comprar al precio que me corresponde'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Carrito y pedidos']
language: es
related: [CDV-RF-003]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: packages/core/src/features/orders/application/use-cases/generate-commercial-order.use-case.test.ts
    commit: 8d6a3cd
---

# Comprar al precio que me corresponde

- **Como:** comprador
- **Quiero:** Que el pedido aplique el precio correspondiente a mi cuenta y a la cantidad de cada producto
- **Para:** aprovechar el precio mayorista si cumplo las condiciones de compra. _(origen: context/scope/scope.md)_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado que tengo acceso al precio mayorista y que la suma de las cantidades del mismo producto alcanza el mínimo, cuando confirmo el pedido, entonces todas las unidades de ese producto se cobran al precio mayorista.
- Dado que mi cuenta no tiene acceso al precio mayorista, cuando confirmo una cantidad que alcanza el mínimo mayorista, entonces se aplica el precio minorista.
