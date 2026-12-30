---
id: CDV-RF-026
title: 'Administrar las categorías del catálogo'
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
  - path: apps/web/features/categories/actions/categories.actions.ts
    commit: 99db992
  - path: packages/core/src/features/categories/application/use-cases/archive-category.use-case.ts
    commit: c180eb0
  - path: packages/core/src/features/categories/application/use-cases/unarchive-category.use-case.test.ts
    commit: 9b9b145
---

# Administrar las categorías del catálogo

El personal autorizado puede crear, editar, archivar y restaurar categorías de su tienda para organizar la oferta comercial.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dada una tienda y datos válidos para una categoría, cuando el personal autorizado la crea o edita, entonces los datos quedan guardados en esa tienda. _(origen: apps/web/features/categories/actions/categories.actions.ts)_
- Dada una categoría con productos asociados que impiden archivarla, cuando el personal solicita el archivo, entonces se rechaza la operación y se conserva el estado de la categoría. _(origen: packages/core/src/features/categories/application/use-cases/archive-category.use-case.ts)_
- Dada una categoría archivada de la tienda, cuando el personal autorizado la restaura, entonces vuelve a quedar activa. _(origen: packages/core/src/features/categories/application/use-cases/unarchive-category.use-case.test.ts)_
