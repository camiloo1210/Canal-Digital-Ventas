---
id: CDV-HU-042
title: 'Identificar qué productos necesitan reposición'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Catálogo e inventario']
language: es
related: [CDV-RF-033]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: packages/core/src/features/dashboard/infrastructure/postgres-admin-catalog-read.adapter.ts
    commit: 7eeb7ca
  - path: apps/web/tests/catalog-results.test.tsx
    commit: 7eeb7ca
---

# Identificar qué productos necesitan reposición

- **Como:** integrante del personal de tienda con acceso al catálogo
- **Quiero:** distinguir los productos agotados de los que necesitan reposición según su cobertura
- **Para:** priorizar la revisión de existencias antes de que se agoten. _(origen: context/scope/scope.md)_
- **Prioridad:** importante

## Criterios de aceptación

- Dado un catálogo con productos activos sin variantes y sin existencias, cuando selecciono el filtro de agotados, entonces puedo revisar esos productos en su propia lista.
- Dado que tengo permiso para consultar la demanda, cuando filtro las prioridades de reposición, entonces puedo revisar los productos cuya cobertura estimada es igual o inferior al plazo de reposición.
- Dado un catálogo con productos pero sin coincidencias para la prioridad elegida, cuando abro ese filtro, entonces el panel muestra que no hay productos para esa selección.
