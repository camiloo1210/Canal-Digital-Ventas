---
id: CDV-RF-060
title: 'Consultar el flujo y las demoras de los pedidos'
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
  - path: apps/web/features/dashboard/components/business-intelligence-orders.tsx
    commit: 1ed7523
---

# Consultar el flujo y las demoras de los pedidos

El reporte logístico presenta la distribución de pedidos por estado, la duración de las etapas con datos suficientes y los pedidos que superan el umbral de demora.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dados pedidos con estados y transiciones registradas, cuando se abre el reporte logístico, entonces se muestran su distribución por estado y la duración observada entre etapas. _(origen: apps/web/features/dashboard/components/business-intelligence-orders.tsx)_
- Dado un pedido sin hora registrada de ingreso a su estado, cuando se evalúa su demora, entonces el sistema no estima una antigüedad para ese pedido. _(origen: packages/core/src/features/dashboard/domain/business-intelligence.test.ts)_
