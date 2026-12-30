---
id: CDV-RF-002
title: 'Generar un pedido desde el checkout'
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
  - path: packages/core/src/features/orders/application/use-cases/generate-commercial-order.use-case.ts
    commit: 8d6a3cd
  - path: apps/web/e2e/buyer/purchase.e2e.ts
    commit: 3e545e7
---

# Generar un pedido desde el checkout

El comprador puede confirmar un carrito de la tienda con sus datos de contacto y entrega. El sistema registra el pedido confirmado y el cobro se realiza por separado.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dado un carrito válido con existencias suficientes y datos de contacto y entrega completos, cuando el comprador confirma, entonces el sistema guarda el pedido en CONFIRMED, descuenta las existencias correspondientes y muestra la confirmación. _(origen: persona)_
- Dado un carrito vacío o con cantidades que superan las existencias disponibles, cuando el comprador intenta confirmar, entonces no se registra un pedido. _(origen: persona)_
