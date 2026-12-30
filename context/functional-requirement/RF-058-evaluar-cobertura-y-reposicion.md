---
id: CDV-RF-058
title: 'Evaluar la cobertura y la reposición en el reporte de inventario'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Reportes comerciales']
language: es
related: []
superseded_by:
sources:
  - path: packages/core/src/features/dashboard/domain/business-intelligence.test.ts
    commit: 6cc3579
---

# Evaluar la cobertura y la reposición en el reporte de inventario

El reporte de inventario estima cobertura y cantidades de reposición para productos elegibles a partir de las ventas, existencias y supuestos del escenario.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dadas existencias y ventas aptas para estimar cobertura, cuando el personal cambia los supuestos de reposición, entonces se recalculan la cobertura y las recomendaciones que corresponden al escenario. _(origen: packages/core/src/features/dashboard/domain/business-intelligence.test.ts)_
- Dado un producto con variantes cuya cobertura no puede estimarse con el stock base, cuando se consulta el reporte, entonces el sistema no presenta una sugerencia de compra basada en ese stock. _(origen: packages/core/src/features/dashboard/domain/business-intelligence.test.ts)_
