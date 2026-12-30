---
id: CDV-RF-024
title: 'Crear y editar las fichas de producto de cada tienda'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Catálogo e inventario']
language: es
related: [CDV-RNF-001]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: packages/core/src/features/products/application/use-cases/create-product.use-case.test.ts
    commit: d2e65b0
  - path: packages/core/src/features/products/application/use-cases/update-product.use-case.test.ts
    commit: d2e65b0
---

# Crear y editar las fichas de producto de cada tienda

El personal autorizado puede crear productos y actualizar sus datos comerciales, como el nombre, la descripción, el código SKU y la categoría dentro de su tienda.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dada una ficha válida con una categoría de la tienda, cuando el personal autorizado la guarda por primera vez, entonces se crea el producto en el catálogo del negocio. _(origen: packages/core/src/features/products/application/use-cases/create-product.use-case.test.ts)_
- Dado un producto existente, cuando el personal guarda una edición válida de su ficha, entonces se actualizan los datos solicitados y se conservan los datos opcionales que no se modificaron. _(origen: packages/core/src/features/products/application/use-cases/update-product.use-case.test.ts)_
- Dada una categoría ajena a la tienda o una edición basada en una versión desactualizada, cuando se intenta guardar la ficha, entonces se rechaza el cambio sin modificar el producto. _(origen: packages/core/src/features/products/application/use-cases/update-product.use-case.test.ts)_
