---
id: CDV-HU-062
title: 'Revisar la rentabilidad estimada de mi tienda'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Reportes comerciales']
language: es
related: [CDV-RF-057]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: packages/core/src/features/dashboard/domain/business-intelligence.test.ts
    commit: 6cc3579
  - path: apps/web/tests/business-intelligence.test.tsx
    commit: 22c91a2
---

# Revisar la rentabilidad estimada de mi tienda

- **Como:** integrante del personal de tienda con acceso a la información correspondiente
- **Quiero:** Revisar la rentabilidad estimada de mi tienda
- **Para:** entender cómo afectan los costos y reembolsos al resultado comercial del período. _(origen: context/scope/scope.md)_
- **Prioridad:** importante

## Criterios de aceptación

- Dado un período con reembolsos registrados, cuando abro Finanzas, entonces puedo consultar el importe reembolsado junto a la estimación de beneficio.
- Dado que el beneficio se estima con costos actuales, cuando consulto su metodología, entonces puedo distinguir ese valor de la utilidad contable.
