---
id: CDV-HU-4
title: 'Explorar el catálogo y consultar la ficha y el precio de un producto'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Catálogo e inventario']
language: es
related: [CDV-RF-029]
superseded_by:
sources:
  - document: 'Quill HU-4 (Jira CDV-4, quill-md d6b9331)'
    date: 2026-12-02
  - path: apps/web/app/store/[tenantSlug]/products/[productId]/page.tsx
    commit: a6bab2d
  - path: supabase/migrations/20261110070000_buyer_wholesale.sql
    commit: 95ccac7
---

# Explorar el catálogo y consultar la ficha y el precio de un producto

- **Como:** comprador
- **Quiero:** explorar los productos de la tienda y consultar la ficha y el precio de uno
- **Para:** comparar la oferta antes de decidir qué comprar. _(origen: documento: Quill HU-4 (Jira CDV-4, quill-md d6b9331))_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado un producto visible en la tienda, cuando abro su ficha desde el catálogo, entonces veo su nombre y precio minorista en la moneda de la tienda, junto con la descripción y el SKU si están disponibles.
- Dado un producto de otra tienda o uno que dejó de estar visible, cuando intento abrirlo desde el catálogo de la tienda actual, entonces el sistema indica que no encuentra el producto.
