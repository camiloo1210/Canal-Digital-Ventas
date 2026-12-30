---
id: CDV-HU-036
title: 'Consultar la guía y el seguimiento disponible de mi pedido'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Logística y notificaciones']
language: es
related: [CDV-RF-016]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: apps/web/features/orders/components/buyer-order-detail.tsx
    commit: f048c3c
  - path: apps/web/tests/buyer-tracking-timeline.test.tsx
    commit: 361f017
---

# Consultar la guía y el seguimiento disponible de mi pedido

- **Como:** comprador
- **Quiero:** consultar la transportadora, copiar la guía y revisar el seguimiento disponible de mi pedido
- **Para:** dar seguimiento a mi envío desde el detalle de la compra. _(origen: context/scope/scope.md)_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado que mi pedido tiene una transportadora y una guía registradas, cuando abro su detalle, entonces veo ambos datos y puedo copiar el número de guía.
- Dado que todavía no se registró una guía para mi pedido, cuando abro su detalle, entonces se indica que aún no hay información de envío registrada.
- Dado que se muestran observaciones de FedEx Sandbox, cuando reviso el seguimiento, entonces las veo identificadas como datos de prueba. Si están desactualizadas, el detalle lo indica.
