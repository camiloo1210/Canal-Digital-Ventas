---
id: CDV-RF-034
title: 'Sincronizar cambios del catálogo con Kivi'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: [Kivi]
topics: ['Catálogo e inventario']
language: es
related: [CDV-ADR-005]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: packages/core/src/features/kivi/application/kivi-events.ts
    commit: e9e678f
  - path: packages/core/src/features/kivi/application/use-cases/sync-kivi-product.use-case.test.ts
    commit: e9e678f
  - path: packages/core/src/features/kivi/application/use-cases/run-kivi-sync-cycle.use-case.test.ts
    commit: f9badb5
---

# Sincronizar cambios del catálogo con Kivi

Para una tienda vinculada a Kivi, el sistema sincroniza de forma asíncrona la creación de productos, los cambios de ficha, precio o existencias y el archivo. Canal Digital Ventas es la referencia para reconciliar diferencias de catálogo.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dado un producto no archivado de una tienda con sincronización activa, cuando se procesa un evento de creación, edición, precio o existencias, entonces se envía a Kivi el estado vigente del producto con el mismo identificador de catálogo. _(origen: packages/core/src/features/kivi/application/use-cases/sync-kivi-product.use-case.test.ts)_
- Dado un producto archivado de una tienda con sincronización activa, cuando se procesa el cambio, entonces el sistema solicita su retiro del catálogo de Kivi. Si la tienda no tiene una vinculación activa, no envía ningún cambio. _(origen: packages/core/src/features/kivi/application/use-cases/sync-kivi-product.use-case.test.ts)_
- Dado un fallo temporal de Kivi, cuando se procesa el cambio, entonces queda disponible para reintento. Si Kivi informa un conflicto de versión, la vinculación se marca para reconciliación sin forzar una versión nueva en ese intento. _(origen: packages/core/src/features/kivi/application/use-cases/sync-kivi-product.use-case.test.ts)_
