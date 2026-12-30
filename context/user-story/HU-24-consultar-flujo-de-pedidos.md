---
id: CDV-HU-24
title: 'Detectar en qué etapas se demoran mis pedidos'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Reportes comerciales']
language: es
related: [CDV-RF-060]
superseded_by:
sources:
  - document: 'Quill HU-24 (Jira CDV-24, quill-md d6b9331)'
    date: 2026-12-02
  - path: packages/core/src/features/dashboard/domain/business-intelligence.test.ts
    commit: 6cc3579
  - path: apps/web/features/dashboard/components/business-intelligence-orders.tsx
    commit: 1ed7523
  - path: apps/web/tests/business-intelligence.test.tsx
    commit: 22c91a2
---

# Detectar en qué etapas se demoran mis pedidos

- **Como:** integrante del personal de tienda con acceso a la información correspondiente
- **Quiero:** Detectar en qué etapas se demoran mis pedidos
- **Para:** encontrar cuellos de botella en la operación de mi tienda. _(origen: documento: Quill HU-24 (Jira CDV-24, quill-md d6b9331))_
- **Prioridad:** importante

## Criterios de aceptación

- Dado un pedido que supera el umbral de su etapa actual, cuando reviso la sección de logística, entonces puedo identificarlo como demorado.
- Dada una etapa sin transiciones medidas, cuando reviso las duraciones, entonces la etapa aparece sin datos de duración.
