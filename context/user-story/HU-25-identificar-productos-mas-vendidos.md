---
id: CDV-HU-25
title: 'Identificar los productos con mayor demanda'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Reportes comerciales']
language: es
related: [CDV-RF-059]
superseded_by:
sources:
  - document: 'Quill HU-25 (Jira CDV-25, quill-md d6b9331)'
    date: 2026-12-02
  - path: apps/web/features/dashboard/components/business-intelligence-ranking.tsx
    commit: 1ed7523
  - path: packages/core/src/features/dashboard/domain/business-intelligence.test.ts
    commit: 6cc3579
---

# Identificar los productos con mayor demanda

- **Como:** integrante del personal de tienda con acceso a la información correspondiente
- **Quiero:** Identificar los productos con mayor demanda
- **Para:** planificar el abastecimiento de mi tienda. _(origen: documento: Quill HU-25 (Jira CDV-25, quill-md d6b9331))_
- **Prioridad:** importante

## Criterios de aceptación

- Dado que el producto con más ingresos no es el de mayor volumen, cuando cambio el ranking de Ingresos a Unidades, entonces puedo identificar el producto con más unidades vendidas.
