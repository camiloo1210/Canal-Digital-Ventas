---
id: CDV-RF-032
title: 'Buscar productos por texto y filtrar por categoría'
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
  - path: apps/web/app/store/[tenantSlug]/page.tsx
    commit: 3d8b30f
  - path: apps/web/features/store/utils/store-filters.parser.ts
    commit: 8422028
  - path: supabase/migrations/20261110070000_buyer_wholesale.sql
    commit: 95ccac7
---

# Buscar productos por texto y filtrar por categoría

La persona que visita una tienda puede buscar productos por texto y acotar el listado a una categoría del catálogo de esa tienda.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dado un catálogo con productos y categorías, cuando se aplica una búsqueda de texto o se selecciona una categoría válida, entonces se actualiza el listado con las coincidencias del filtro elegido. _(origen: apps/web/app/store/[tenantSlug]/page.tsx)_
- Dadas una búsqueda de texto y una categoría válida de la misma tienda, cuando se aplican juntas, entonces el listado muestra solo los productos que coinciden con ambos filtros. _(origen: supabase/migrations/20261110070000_buyer_wholesale.sql)_
