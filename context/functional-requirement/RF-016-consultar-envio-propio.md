---
id: CDV-RF-016
title: 'Consultar los datos de envío y el seguimiento de un pedido propio'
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
  - path: apps/web/app/(buyer)/purchases/[orderId]/page.tsx
    commit: f048c3c
  - path: apps/web/tests/buyer-tracking-timeline.test.tsx
    commit: 361f017
---

# Consultar los datos de envío y el seguimiento de un pedido propio

El comprador puede consultar la guía registrada de un pedido propio y ver las actualizaciones de seguimiento disponibles en su detalle.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dado un pedido propio con una guía registrada, cuando el comprador abre su detalle, entonces puede consultar sus datos de envío. Si intenta abrir un pedido ajeno, el sistema indica que no se encuentra. _(origen: apps/web/app/(buyer)/purchases/[orderId]/page.tsx)_
- Dada una guía con observaciones de FedEx Sandbox, cuando se muestra su seguimiento, entonces las observaciones aparecen identificadas como datos de prueba. Si todavía no hay una primera consulta, el sistema indica que está pendiente sin mostrar eventos. _(origen: apps/web/tests/buyer-tracking-timeline.test.tsx)_
