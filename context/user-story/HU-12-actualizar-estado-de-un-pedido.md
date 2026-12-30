---
id: CDV-HU-12
title: 'Actualizar el estado de un pedido de mi tienda'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Carrito y pedidos']
language: es
related: [CDV-RF-006]
superseded_by:
sources:
  - document: 'Quill HU-12 (Jira CDV-12, quill-md d6b9331)'
    date: 2026-12-02
  - path: packages/core/src/features/orders/application/use-cases/change-order-status.use-case.test.ts
    commit: b5548c0
---

# Actualizar el estado de un pedido de mi tienda

- **Como:** integrante del personal de la tienda con permiso para gestionar pedidos
- **Quiero:** actualizar desde el panel el estado de un pedido de mi tienda
- **Para:** reflejar el avance real de la preparación, el envío y la entrega. _(origen: documento: Quill HU-12 (Jira CDV-12, quill-md d6b9331))_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado un pedido en preparación con el pago liquidado, cuando confirmo desde el panel que fue enviado, entonces el pedido queda en estado Enviado.
- Dado que otro integrante del equipo ya actualizó el mismo pedido, cuando envío un cambio desde la versión anterior, entonces el sistema rechaza mi cambio y conserva el estado que ya se guardó.
- Dado un pedido con el pago aún sin liquidar, cuando intento marcarlo como En preparación, entonces el sistema rechaza la actualización.
