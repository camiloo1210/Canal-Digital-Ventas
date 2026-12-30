---
id: CDV-HU-031
title: 'Consultar mis compras y el estado de un pedido'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Carrito y pedidos']
language: es
related: [CDV-RF-004]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: apps/web/tests/buyer-purchase-details-page.test.tsx
    commit: d53ecd6
---

# Consultar mis compras y el estado de un pedido

- **Como:** comprador
- **Quiero:** Consultar mi historial y el estado de cada pedido propio
- **Para:** dar seguimiento a las compras que hice en las tiendas del canal digital. _(origen: context/scope/scope.md)_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado que tengo un pedido propio, cuando lo abro desde mi historial de Compras, entonces puedo revisar sus datos y su estado.
- Dado que mi sesión no está activa, cuando abro un enlace al detalle de una compra, entonces el sistema me pide iniciar sesión antes de consultar sus datos.
- Dado que inicié sesión, cuando intento abrir el pedido de otra cuenta, entonces el sistema indica que no encuentra el pedido.
