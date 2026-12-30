---
id: CDV-RF-006
title: 'Avanzar el estado del pedido desde el panel'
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
  - path: packages/core/src/features/orders/application/use-cases/change-order-status.use-case.ts
    commit: b5548c0
  - path: packages/core/src/features/orders/application/use-cases/change-order-status.use-case.test.ts
    commit: b5548c0
---

# Avanzar el estado del pedido desde el panel

El personal autorizado puede avanzar los pedidos de su tienda por las etapas de preparación, envío y entrega cuando el pago y el estado actual lo permiten.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dado un pedido de la tienda con pago liquidado y un usuario con permiso para gestionarlo, cuando el usuario selecciona el siguiente estado permitido, entonces el sistema registra el avance de pagado a en preparación, de en preparación a enviado o de enviado a entregado, según corresponda. _(origen: packages/core/src/features/orders/application/use-cases/change-order-status.use-case.test.ts)_
- Dada una solicitud sin el permiso requerido, sobre un pedido de otra tienda, con un pago sin liquidar, basada en una versión desactualizada o que omite una etapa, cuando el usuario intenta avanzar el pedido, entonces se rechaza la solicitud y el estado queda igual. _(origen: packages/core/src/features/orders/application/use-cases/change-order-status.use-case.test.ts)_
