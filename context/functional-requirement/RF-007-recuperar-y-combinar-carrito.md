---
id: CDV-RF-007
title: 'Recuperar y combinar el carrito al iniciar sesión'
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
  - path: apps/web/features/cart/sync/cart-sync.controller.ts
    commit: 959d575
  - path: packages/core/src/features/carts/application/use-cases/merge-buyer-cart.use-case.ts
    commit: 15728c1
  - path: packages/core/src/features/carts/application/use-cases/buyer-cart.use-cases.test.ts
    commit: 4a2015f
---

# Recuperar y combinar el carrito al iniciar sesión

Al iniciar sesión, el comprador recupera el carrito guardado para la tienda que está visitando. Los artículos agregados como invitado en esa tienda se incorporan al carrito de la cuenta.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dado un comprador con un carrito activo guardado para la tienda y sin artículos locales, cuando inicia sesión y abre esa tienda, entonces ve su carrito con los datos vigentes del catálogo. _(origen: packages/core/src/features/carts/application/use-cases/buyer-cart.use-cases.test.ts)_
- Dados artículos guardados y artículos de invitado en la misma tienda, cuando se combinan al iniciar sesión, entonces el carrito conserva los productos válidos de ambos según los límites aplicables. Si un producto aparece en ambos, se conserva la mayor de las cantidades, ajustada a la disponibilidad y a los límites del carrito. _(origen: packages/core/src/features/carts/application/use-cases/buyer-cart.use-cases.test.ts)_
- Dada una combinación ya aplicada, cuando se repite con los mismos artículos y el catálogo sigue igual, entonces las líneas y sus cantidades permanecen iguales. _(origen: packages/core/src/features/carts/application/use-cases/buyer-cart.use-cases.test.ts)_
