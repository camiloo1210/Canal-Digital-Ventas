---
id: CDV-HU-5
title: 'Comprobar la disponibilidad de un producto antes de comprarlo'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Catálogo e inventario']
language: es
related: [CDV-RF-030]
superseded_by:
sources:
  - document: 'Quill HU-5 (Jira CDV-5, quill-md d6b9331)'
    date: 2026-12-02
  - path: apps/web/app/store/[tenantSlug]/products/[productId]/page.tsx
    commit: a6bab2d
  - path: supabase/migrations/20261110070000_buyer_wholesale.sql
    commit: 95ccac7
  - path: apps/web/tests/cart-availability.test.ts
    commit: 561192c
---

# Comprobar la disponibilidad de un producto antes de comprarlo

- **Como:** comprador
- **Quiero:** comprobar la disponibilidad y la cantidad que puedo agregar
- **Para:** elegir una cantidad que la tienda pueda atender. _(origen: documento: Quill HU-5 (Jira CDV-5, quill-md d6b9331))_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado un producto visible que tiene más de 20 unidades, cuando consulto su disponibilidad, entonces aparece como Disponible. Si quedan entre 1 y 20 unidades, aparece como Pocas unidades.
- Dado un producto con información de compra disponible, cuando consulto el detalle con sesión iniciada, entonces puedo ver cuántas unidades están disponibles.
- Dado que un producto tiene una cantidad disponible conocida, cuando intento agregar más unidades que las disponibles, entonces la cantidad de mi carrito no supera ese límite.
