---
id: CDV-RF-023
title: 'Revisar el historial de entrega de avisos de Kivi desde el panel'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Logística y notificaciones']
language: es
related: [CDV-RNF-001]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: packages/core/src/features/kivi/infrastructure/kivi-messaging-read.repository.ts
    commit: 14bc5cb
  - path: apps/web/features/kivi/components/kivi-deliveries-panel.tsx
    commit: 6d27015
---

# Revisar el historial de entrega de avisos de Kivi desde el panel

La persona propietaria de una tienda conectada puede revisar y actualizar el historial reciente de entregas de Kivi desde el panel de integraciones.

- **Prioridad:** deseable
- **Estado:** implementado

## Criterios de aceptación

- Dada una tienda conectada con avisos registrados, cuando su propietario abre el historial, entonces puede consultar el canal, la referencia del evento, la fecha de actualización y el estado de cada entrega disponible. _(origen: apps/web/features/kivi/components/kivi-deliveries-panel.tsx)_
- Dada una tienda conectada, cuando su propietario abre el historial y Kivi no devuelve entregas, entonces el panel muestra que el historial está vacío. Si la consulta no está disponible, el panel lo indica por separado. _(origen: apps/web/features/kivi/components/kivi-deliveries-panel.tsx)_
