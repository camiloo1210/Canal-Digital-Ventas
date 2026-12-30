---
id: CDV-RF-057
title: 'Consultar la rentabilidad estimada y los reembolsos'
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
  - path: apps/web/tests/business-intelligence.test.tsx
    commit: 22c91a2
---

# Consultar la rentabilidad estimada y los reembolsos

El reporte financiero muestra los reembolsos y estima la rentabilidad del producto con los costos actuales del catálogo y las ventas del período.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dado un período con ventas, descuentos y costos disponibles, cuando se consulta el reporte financiero, entonces se muestra la estimación correspondiente y se identifica que usa costos actuales. _(origen: packages/core/src/features/dashboard/domain/business-intelligence.test.ts)_
- Dados pedidos de distintas monedas, cuando se calculan los importes del reporte, entonces se excluyen los importes incompatibles y se informa de esa exclusión por separado de los recuentos. _(origen: apps/web/tests/business-intelligence.test.tsx)_
