---
id: CDV-HU-22
title: 'Consultar los indicadores de mi tienda'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Reportes comerciales']
language: es
related: [CDV-RF-054]
superseded_by:
sources:
  - document: 'Quill HU-22 (Jira CDV-22, quill-md d6b9331)'
    date: 2026-12-02
  - path: apps/web/tests/dashboard-overview.test.tsx
    commit: 03eeea8
---

# Consultar los indicadores de mi tienda

- **Como:** integrante del personal de tienda con acceso a la información correspondiente
- **Quiero:** Consultar los indicadores de mi tienda
- **Para:** revisar cómo marcha el negocio al abrir el panel. _(origen: documento: Quill HU-22 (Jira CDV-22, quill-md d6b9331))_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado un período con ventas y un período anterior comparable, cuando abro el resumen, entonces puedo distinguir el sentido de la variación de los indicadores.
- Dado un período que carece de una base de comparación, cuando abro el resumen, entonces el panel indica esa condición.
