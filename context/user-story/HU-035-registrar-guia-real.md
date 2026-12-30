---
id: CDV-HU-035
title: 'Registrar la guía real de un pedido'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Logística y notificaciones']
language: es
related: [CDV-RF-015]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: packages/core/src/features/orders/application/use-cases/register-manual-shipment.use-case.test.ts
    commit: 7300285
---

# Registrar la guía real de un pedido

- **Como:** integrante del personal de la tienda con permiso para gestionar pedidos
- **Quiero:** guardar o corregir la transportadora y la guía de un envío real
- **Para:** dejar identificada la guía que el comprador debe consultar. _(origen: context/scope/scope.md)_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado un pedido pagado de mi tienda con una guía emitida por la transportadora, cuando guardo la transportadora y la guía manualmente, entonces el pedido queda asociado a esos datos.
- Dado que otra persona ya corrigió la guía, cuando intento guardar un cambio desde la versión anterior, entonces el sistema rechaza el cambio y conserva la guía vigente.
