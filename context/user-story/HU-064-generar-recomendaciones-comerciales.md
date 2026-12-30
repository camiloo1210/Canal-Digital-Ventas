---
id: CDV-HU-064
title: 'Pedir recomendaciones para la sección del reporte que estoy consultando'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Reportes comerciales']
language: es
related: [CDV-RF-061]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: packages/core/src/features/dashboard/application/use-cases/generate-business-advice.use-case.test.ts
    commit: eb7359e
  - path: apps/web/tests/business-advice.actions.test.ts
    commit: 22c91a2
---

# Pedir recomendaciones para la sección del reporte que estoy consultando

- **Como:** integrante del personal de tienda con acceso a la información correspondiente
- **Quiero:** Pedir recomendaciones para la sección del reporte que estoy consultando
- **Para:** obtener ideas aplicables a los datos de mi tienda y a la decisión que estoy evaluando. _(origen: context/scope/scope.md)_
- **Prioridad:** importante

## Criterios de aceptación

- Dado que estoy consultando Ventas en un período específico, cuando pido recomendaciones desde esa sección, entonces la solicitud usa el contexto de Ventas y ese período.
- Dado que el asesor devuelve una referencia válida a un producto, cuando se muestra la recomendación, entonces la aplicación presenta el nombre del producto correspondiente.
