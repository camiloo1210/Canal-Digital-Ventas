---
id: CDV-HU-23
title: 'Comparar las ventas entre períodos'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Reportes comerciales']
language: es
related: [CDV-RF-055]
superseded_by:
sources:
  - document: 'Quill HU-23 (Jira CDV-23, quill-md d6b9331)'
    date: 2026-12-02
  - path: packages/core/src/features/dashboard/domain/business-intelligence.test.ts
    commit: 6cc3579
  - path: apps/web/tests/business-intelligence.test.tsx
    commit: 22c91a2
---

# Comparar las ventas entre períodos

- **Como:** integrante del personal de tienda con acceso a la información correspondiente
- **Quiero:** Comparar las ventas entre períodos
- **Para:** entender cómo han cambiado los ingresos de mi tienda. _(origen: documento: Quill HU-23 (Jira CDV-23, quill-md d6b9331))_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado un rango de fechas válido, cuando lo aplico, entonces el reporte usa el rango indicado y muestra la comparación de sus días con los del período anterior.
- Dada una fecha con datos en el gráfico, cuando consulto su valor, entonces puedo ver el importe exacto que corresponde a esa fecha.
