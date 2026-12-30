---
id: CDV-RF-061
title: 'Generar recomendaciones para la sección del reporte consultada'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Reportes comerciales']
language: es
related: [CDV-RNF-001]
superseded_by:
sources:
  - path: packages/core/src/features/dashboard/application/use-cases/generate-business-advice.use-case.test.ts
    commit: eb7359e
  - path: apps/web/tests/business-advice.actions.test.ts
    commit: 22c91a2
---

# Generar recomendaciones para la sección del reporte consultada

El personal autorizado puede pedir recomendaciones con IA para una sección y período del reporte. La solicitud usa un resumen con datos agrupados y referencias de producto.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dado un usuario autorizado con una sección y período válidos, cuando solicita recomendaciones, entonces el asesor recibe los datos agregados de esa sección y período sin nombres de productos ni identificadores de clientes. _(origen: packages/core/src/features/dashboard/application/use-cases/generate-business-advice.use-case.test.ts)_
- Dado un usuario sin permiso o una sección inválida, cuando intenta solicitar recomendaciones, entonces se rechaza la solicitud antes de llamar al asesor. _(origen: apps/web/tests/business-advice.actions.test.ts)_
