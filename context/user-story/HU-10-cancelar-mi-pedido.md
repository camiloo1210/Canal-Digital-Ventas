---
id: CDV-HU-10
title: 'Cancelar un pedido propio elegible'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Carrito y pedidos']
language: es
related: [CDV-RF-005]
superseded_by:
sources:
  - document: 'Quill HU-10 (Jira CDV-10, quill-md d6b9331)'
    date: 2026-12-02
  - path: packages/core/src/features/orders/application/use-cases/cancel-order.use-case.test.ts
    commit: 2dcce9c
---

# Cancelar un pedido propio elegible

- **Como:** comprador
- **Quiero:** Cancelar un pedido propio que aún admite cancelación directa
- **Para:** anular una compra que decidí no continuar. _(origen: documento: Quill HU-10 (Jira CDV-10, quill-md d6b9331))_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado un pedido propio confirmado que todavía no se ha cobrado, cuando lo cancelo, entonces su estado queda en CANCELLED y las unidades comprometidas vuelven al inventario.
- Dado que el pago se liquidó antes de que se procesara mi solicitud, cuando intento cancelar directamente el pedido, entonces el sistema rechaza la cancelación y conserva las existencias comprometidas.
