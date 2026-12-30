---
id: CDV-RF-025
title: 'Controlar la publicación y el archivo de productos'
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
  - path: packages/core/src/features/products/application/use-cases/archive-product.use-case.test.ts
    commit: 3c612cc
  - path: packages/core/src/features/products/application/use-cases/unarchive-product.use-case.test.ts
    commit: 2dcce9c
  - path: packages/core/src/features/products/domain/entities/product.entity.ts
    commit: 2dcce9c
---

# Controlar la publicación y el archivo de productos

El personal autorizado puede retirar un producto del catálogo comercial archivándolo y reincorporarlo restaurándolo. El estado al restaurar depende de sus existencias.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dado un producto sin archivar de la tienda, cuando el personal autorizado lo archiva, entonces el producto deja de ofrecerse en el catálogo comercial y conserva su ficha archivada. _(origen: packages/core/src/features/products/application/use-cases/archive-product.use-case.test.ts)_
- Dado un producto archivado, cuando se restaura, entonces queda activo si tiene existencias o agotado si tiene cero unidades. _(origen: packages/core/src/features/products/domain/entities/product.entity.ts)_
