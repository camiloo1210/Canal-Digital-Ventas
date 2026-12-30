---
id: CDV-HU-043
title: 'Mantener actualizado en Kivi el catálogo de mi tienda'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Catálogo e inventario']
language: es
related: [CDV-RF-034]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: packages/core/src/features/kivi/application/use-cases/sync-kivi-product.use-case.test.ts
    commit: e9e678f
---

# Mantener actualizado en Kivi el catálogo de mi tienda

- **Como:** integrante del personal de una tienda conectada a Kivi
- **Quiero:** que los cambios de mi catálogo se reflejen en Kivi
- **Para:** mantener al día la oferta que consulta el asistente sin tener que modificarla dos veces. _(origen: context/scope/scope.md)_
- **Prioridad:** importante

## Criterios de aceptación

- Dada una tienda con sincronización activa y un producto ya presente en Kivi, cuando cambio su precio o existencias y se procesa la sincronización, entonces Kivi recibe los datos vigentes para ese mismo producto.
- Dado un producto que ya no ofrezco, cuando lo archivo y se procesa el cambio, entonces se solicita que se retire del catálogo de Kivi.
- Dado que Kivi tiene una versión del producto que entra en conflicto con la que se intenta enviar, cuando se procesa la sincronización, entonces el sistema marca la conexión para reconciliar el catálogo.
