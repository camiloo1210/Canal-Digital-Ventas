---
id: CDV-RF-054
title: 'Consultar los indicadores del negocio'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Reportes comerciales']
language: es
related: [CDV-RNF-001]
superseded_by:
sources:
  - path: apps/web/tests/dashboard-overview.test.tsx
    commit: 03eeea8
---

# Consultar los indicadores del negocio

El personal autorizado puede consultar en el panel un resumen de ingresos netos, pedidos pagados, ticket promedio y compradores del período seleccionado.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dado un negocio con actividad, cuando el personal consulta el resumen de un período, entonces ve sus cuatro indicadores calculados para ese período. _(origen: apps/web/tests/dashboard-overview.test.tsx)_
- Dada una acción que requiere un permiso adicional, cuando el personal consulta la cola correspondiente en el resumen, entonces solo puede abrirla si tiene el permiso necesario. _(origen: apps/web/tests/dashboard-overview.test.tsx)_
