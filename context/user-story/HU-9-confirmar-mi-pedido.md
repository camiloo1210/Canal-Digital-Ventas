---
id: CDV-HU-9
title: 'Confirmar mi pedido desde el carrito'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Carrito y pedidos']
language: es
related: [CDV-RF-002]
superseded_by:
sources:
  - document: 'Quill HU-9 (Jira CDV-9, quill-md d6b9331)'
    date: 2026-12-02
  - path: apps/web/tests/checkout.actions.test.ts
    commit: 8d6a3cd
---

# Confirmar mi pedido desde el carrito

- **Como:** comprador
- **Quiero:** Confirmar el carrito con mis datos de contacto y entrega
- **Para:** obtener una referencia de mi pedido para continuar con el pago. _(origen: documento: Quill HU-9 (Jira CDV-9, quill-md d6b9331))_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado un checkout válido, cuando confirmo el pedido, entonces recibo su referencia junto con la confirmación.
- Dado que mi correo es inválido o falta un dato obligatorio, cuando envío el checkout, entonces veo qué campos debo corregir, conservo los valores ingresados y no se registra el pedido.
