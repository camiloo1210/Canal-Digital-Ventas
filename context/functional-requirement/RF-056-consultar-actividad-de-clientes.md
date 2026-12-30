---
id: CDV-RF-056
title: 'Consultar segmentos de actividad de clientes'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Reportes comerciales']
language: es
related: [CDV-RNF-001]
superseded_by:
sources:
  - path: packages/core/src/features/dashboard/infrastructure/postgres-business-intelligence-read.adapter.test.ts
    commit: 676c894
  - path: apps/web/tests/business-intelligence.test.tsx
    commit: 22c91a2
---

# Consultar segmentos de actividad de clientes

El reporte de ventas permite revisar segmentos de compradores por actividad. Las listas con clientes identificados requieren acceso a pedidos.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dado un usuario autorizado para consultar reportes y pedidos, cuando abre un segmento de compradores, entonces puede revisar la actividad de clientes correspondiente a la tienda. _(origen: packages/core/src/features/dashboard/infrastructure/postgres-business-intelligence-read.adapter.test.ts)_
- Dado un usuario que puede consultar el reporte pero no tiene acceso a pedidos, cuando abre el reporte, entonces no recibe la lista de actividad de clientes identificados. _(origen: packages/core/src/features/dashboard/infrastructure/postgres-business-intelligence-read.adapter.test.ts)_
