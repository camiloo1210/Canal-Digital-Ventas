---
id: CDV-RF-033
title: 'Identificar prioridades de reposición desde el panel'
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
  - path: packages/core/src/features/dashboard/infrastructure/postgres-admin-catalog-read.adapter.ts
    commit: 7eeb7ca
  - path: apps/web/tests/catalog-results.test.tsx
    commit: 7eeb7ca
---

# Identificar prioridades de reposición desde el panel

El personal autorizado puede usar el catálogo del panel para identificar productos agotados y, si puede consultar la demanda, distinguir los que necesitan reposición según la cobertura estimada.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dado el catálogo de una tienda con productos sin variantes y existencias en cero, cuando el personal selecciona el filtro de agotados, entonces ve los productos que cumplen esa condición. _(origen: packages/core/src/features/dashboard/infrastructure/postgres-admin-catalog-read.adapter.ts)_
- Dado un usuario con permiso para consultar la demanda y productos con cobertura estimada igual o inferior al plazo de reposición, cuando selecciona las prioridades de reposición, entonces puede consultar los productos clasificados para reponer. _(origen: packages/core/src/features/dashboard/infrastructure/postgres-admin-catalog-read.adapter.ts)_
- Dado un catálogo con productos pero sin coincidencias para la prioridad seleccionada, cuando el personal aplica ese filtro, entonces el panel indica que la selección está vacía y conserva el catálogo. _(origen: apps/web/tests/catalog-results.test.tsx)_
