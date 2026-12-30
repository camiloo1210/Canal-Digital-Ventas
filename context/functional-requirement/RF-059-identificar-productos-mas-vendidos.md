---
id: CDV-RF-059
title: 'Identificar los productos más vendidos'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Reportes comerciales']
language: es
related: []
superseded_by:
sources:
  - path: apps/web/features/dashboard/components/business-intelligence-ranking.tsx
    commit: 1ed7523
  - path: packages/core/src/features/dashboard/domain/business-intelligence.test.ts
    commit: 6cc3579
---

# Identificar los productos más vendidos

El reporte ordena los productos del período por unidades vendidas o ingresos según la medida que elija el usuario.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dado un reporte de ventas con varios productos, cuando el usuario selecciona Unidades o Ingresos, entonces el orden del ranking corresponde a la medida seleccionada. _(origen: apps/web/features/dashboard/components/business-intelligence-ranking.tsx)_
- Dado un producto de precio alto con menos unidades vendidas que otro de precio menor, cuando se ordena por unidades, entonces el orden refleja el volumen de venta. _(origen: packages/core/src/features/dashboard/domain/business-intelligence.test.ts)_
