---
id: CDV-RF-055
title: 'Comparar las ventas por período'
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

# Comparar las ventas por período

El personal con acceso a reportes puede consultar la serie de ventas del período elegido y su comparación con el anterior.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dado un período válido, cuando se consulta el reporte de ventas, entonces se muestran los importes diarios del período y la comparación con el anterior. _(origen: packages/core/src/features/dashboard/domain/business-intelligence.test.ts)_
- Dado que el período no tiene una base suficiente para calcular una variación, cuando se consulta la comparación, entonces se indica que la variación no está disponible. _(origen: apps/web/tests/business-intelligence.test.tsx)_
