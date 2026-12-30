---
id: CDV-RF-001
title: 'Editar el carrito de cada tienda'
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
  - path: apps/web/e2e/buyer/purchase.e2e.ts
    commit: 3e545e7
  - path: apps/web/features/cart/components/cart-sheet.tsx
    commit: 51608dd
  - path: packages/core/src/features/carts/application/use-cases/buyer-cart.use-cases.test.ts
    commit: 4a2015f
---

# Editar el carrito de cada tienda

El comprador puede agregar productos, cambiar cantidades y quitar artículos del carrito de la tienda que está visitando.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dado un producto disponible, cuando el comprador lo agrega, entonces aparece en el carrito de esa tienda con la cantidad seleccionada. _(origen: apps/web/e2e/buyer/purchase.e2e.ts)_
- Dado un producto en el carrito, cuando el comprador cambia su cantidad dentro de las existencias disponibles o lo retira, entonces el carrito refleja el cambio. _(origen: apps/web/features/cart/components/cart-sheet.tsx)_
