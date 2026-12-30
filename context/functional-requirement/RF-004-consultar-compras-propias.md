---
id: CDV-RF-004
title: 'Consultar el historial y el detalle de compras propias'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Carrito y pedidos']
language: es
related: [CDV-RNF-001]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: apps/web/app/(buyer)/purchases/page.tsx
    commit: daa2422
  - path: apps/web/app/(buyer)/purchases/[orderId]/page.tsx
    commit: f048c3c
---

# Consultar el historial y el detalle de compras propias

El comprador autenticado puede consultar sus pedidos y abrir el detalle de cualquiera que le pertenezca.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dado un comprador autenticado con pedidos registrados, cuando abre Compras, entonces el historial muestra los pedidos asociados a su cuenta. _(origen: apps/web/app/(buyer)/purchases/page.tsx)_
- Dado un pedido propio, cuando el comprador abre su detalle, entonces puede consultar el pedido. Si intenta abrir un pedido ajeno, el sistema responde que no se encuentra. _(origen: apps/web/app/(buyer)/purchases/[orderId]/page.tsx)_
