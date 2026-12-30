---
id: CDV-HU-032
title: 'Retomar mi carrito al iniciar sesión'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Carrito y pedidos']
language: es
related: [CDV-RF-007]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: apps/web/tests/cart-sync.controller.test.ts
    commit: 959d575
  - path: packages/core/src/features/carts/application/use-cases/buyer-cart.use-cases.test.ts
    commit: 4a2015f
---

# Retomar mi carrito al iniciar sesión

- **Como:** comprador
- **Quiero:** recuperar el carrito de la tienda e incorporar lo que agregué como invitado
- **Para:** continuar la compra que preparé en esa tienda sin volver a buscar los productos. _(origen: context/scope/scope.md)_
- **Prioridad:** importante

## Criterios de aceptación

- Dado que guardé dos unidades de un producto en mi cuenta y agregué tres como invitado en la misma tienda, cuando inicio sesión y hay existencias suficientes, entonces mi carrito muestra una sola línea con tres unidades.
- Dado que preparé un carrito como invitado en otra tienda, cuando inicio sesión y abro la tienda actual, entonces los artículos de la otra tienda no se incorporan a este carrito.
- Dado que no tengo un carrito activo guardado ni artículos de invitado en esa tienda, cuando inicio sesión y abro su carrito, entonces aparece vacío.
