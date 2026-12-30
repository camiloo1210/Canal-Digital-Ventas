---
id: CDV-RF-031
title: 'Gestionar la galería de imágenes de un producto'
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
  - path: packages/core/src/features/products/domain/entities/product-gallery.test.ts
    commit: 556cc71
  - path: apps/web/tests/product-image-carousel.test.tsx
    commit: f7f7e6d
---

# Gestionar la galería de imágenes de un producto

El personal autorizado puede mantener las imágenes de la ficha. La primera imagen de la galería se usa como portada y las imágenes disponibles se pueden recorrer en el detalle del producto.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dada una edición válida de la galería, cuando se guardan las imágenes que se conservarán y las nuevas, entonces se retienen las imágenes existentes seleccionadas, se añaden las nuevas y la primera imagen queda como portada. _(origen: packages/core/src/features/products/domain/entities/product-gallery.test.ts)_
- Dada una edición que dejaría la galería con más de ocho imágenes o con imágenes duplicadas, cuando se intenta guardar, entonces el sistema rechaza la galería. _(origen: packages/core/src/features/products/domain/entities/product-gallery.test.ts)_
- Dado un producto con varias imágenes, cuando se abre su detalle, entonces la persona puede recorrerlas con los controles de la galería. Si no hay imágenes, se muestra el recurso visual de respaldo. _(origen: apps/web/tests/product-image-carousel.test.tsx)_
