---
id: CDV-HU-16
title: 'Consultar el estado de mi pedido con el asistente de Kivi'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Logística y notificaciones']
language: es
related: [CDV-RF-022]
superseded_by:
sources:
  - document: 'Quill HU-16 (Jira CDV-16, quill-md d6b9331)'
    date: 2026-12-02
  - person: product-owner
    date: 2026-12-29
  - path: packages/core/src/features/kivi/infrastructure/postgres-kivi-order-lookup-read.repository.test.ts
    commit: 0e401aa
---

# Consultar el estado de mi pedido con el asistente de Kivi

- **Como:** comprador
- **Quiero:** preguntar al asistente de Kivi por el estado de mi pedido
- **Para:** dar seguimiento a mi compra desde la conversación con la tienda. _(origen: documento: Quill HU-16 (Jira CDV-16, quill-md d6b9331))_
- **Prioridad:** importante

## Criterios de aceptación

- Dado que mi teléfono está verificado y coincide con el de un pedido de la tienda, cuando pregunto al asistente por ese pedido, entonces la consulta de Kivi puede recuperar su estado sin que yo tenga que usar un comando específico.
- Dado que mi teléfono no está verificado, cuando proporciono una referencia de pedido no predecible que corresponde a la tienda, entonces el asistente puede recuperar el estado de ese pedido.
- Dado que mi teléfono no está verificado y no proporciono una referencia válida, cuando pido información sobre el pedido, entonces la consulta no devuelve datos de pedidos.
