---
id: CDV-RF-030
title: 'Consultar la disponibilidad de un producto'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Catálogo e inventario']
language: es
related: []
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: apps/web/features/store/components/store-product-stock-badge.tsx
    commit: 8422028
  - path: apps/web/app/store/[tenantSlug]/products/[productId]/page.tsx
    commit: a6bab2d
  - path: apps/web/tests/cart-availability.test.ts
    commit: 561192c
---

# Consultar la disponibilidad de un producto

El catálogo indica si un producto está disponible, tiene pocas existencias, está agotado o requiere consultar su disponibilidad. Cuando hay una cantidad disponible para comprar, se usa como límite de la cantidad que el comprador puede agregar.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dado un producto con una clasificación de disponibilidad, cuando se muestra su ficha, entonces el visitante ve el aviso correspondiente. Si la clasificación requiere confirmación, se muestra Consultar disponibilidad. _(origen: apps/web/features/store/components/store-product-stock-badge.tsx)_
- Dado un producto con unidades disponibles, cuando el comprador agrega varias unidades o aumenta la cantidad, entonces no puede superar las existencias disponibles. _(origen: apps/web/tests/cart-availability.test.ts)_
