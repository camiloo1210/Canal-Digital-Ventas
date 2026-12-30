---
id: CDV-HU-061
title: 'Revisar qué clientes necesitan seguimiento'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Reportes comerciales']
language: es
related: [CDV-RF-056]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: packages/core/src/features/dashboard/infrastructure/postgres-business-intelligence-read.adapter.test.ts
    commit: 676c894
  - path: apps/web/tests/business-intelligence.test.tsx
    commit: 22c91a2
---

# Revisar qué clientes necesitan seguimiento

- **Como:** integrante del personal de tienda con acceso a la información correspondiente
- **Quiero:** Revisar qué clientes necesitan seguimiento
- **Para:** priorizar el seguimiento comercial según la actividad de compra. _(origen: context/scope/scope.md)_
- **Prioridad:** importante

## Criterios de aceptación

- Dado que tengo acceso a pedidos, cuando cambio de segmento de compradores, entonces el reporte conserva mi tienda y el período aplicado.
- Dado un comprador de la lista con un último pedido pagado y permiso para verlo, cuando abro su enlace, entonces puedo ir al detalle de ese pedido.
