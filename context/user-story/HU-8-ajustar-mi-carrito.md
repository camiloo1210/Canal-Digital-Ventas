---
id: CDV-HU-8
title: 'Ajustar los productos y cantidades de mi carrito'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Carrito y pedidos']
language: es
related: [CDV-RF-001]
superseded_by:
sources:
  - document: 'Quill HU-8 (Jira CDV-8, quill-md d6b9331)'
    date: 2026-12-02
  - path: apps/web/tests/cart-availability.test.ts
    commit: 561192c
---

# Ajustar los productos y cantidades de mi carrito

- **Como:** comprador
- **Quiero:** Ajustar los artículos y sus cantidades antes de confirmar
- **Para:** reunir en un solo carrito los artículos de mi compra. _(origen: documento: Quill HU-8 (Jira CDV-8, quill-md d6b9331))_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado un producto que ya está en el carrito, cuando vuelvo a agregarlo, entonces se actualiza la cantidad de esa línea hasta el máximo disponible.
- Dado un producto sin existencias, cuando intento agregarlo, entonces no se incorpora al carrito.
