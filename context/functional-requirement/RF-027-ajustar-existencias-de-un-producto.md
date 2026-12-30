---
id: CDV-RF-027
title: 'Ajustar las existencias de un producto'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Catálogo e inventario']
language: es
related: [CDV-RNF-002]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: packages/core/src/features/products/application/use-cases/adjust-product-stock.use-case.test.ts
    commit: 3c612cc
  - path: packages/core/src/features/products/application/use-cases/update-product.use-case.test.ts
    commit: d2e65b0
---

# Ajustar las existencias de un producto

El personal autorizado puede registrar la cantidad disponible de un producto de su tienda. El ajuste actualiza el estado de disponibilidad cuando se agota o vuelve a tener existencias.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dado un producto activo, cuando el personal guarda un ajuste a cero unidades, entonces se guarda esa cantidad y el producto pasa a Agotado. _(origen: packages/core/src/features/products/application/use-cases/adjust-product-stock.use-case.test.ts)_
- Dado un producto agotado, cuando el personal registra una cantidad positiva, entonces se guarda la nueva cantidad y el producto vuelve a estar activo. _(origen: packages/core/src/features/products/application/use-cases/adjust-product-stock.use-case.test.ts)_
- Dada una cantidad negativa, cuando se intenta guardar el ajuste, entonces se rechaza y se conserva la cantidad previa. _(origen: packages/core/src/features/products/application/use-cases/adjust-product-stock.use-case.test.ts)_
