---
id: CDV-RF-029
title: 'Consultar el catálogo y el detalle de un producto'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Catálogo e inventario']
language: es
related: [CDV-RNF-001]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: apps/web/app/store/[tenantSlug]/page.tsx
    commit: 3d8b30f
  - path: apps/web/app/store/[tenantSlug]/products/[productId]/page.tsx
    commit: a6bab2d
---

# Consultar el catálogo y el detalle de un producto

La persona que visita una tienda puede explorar su catálogo y abrir la ficha de un producto visible para consultar sus datos comerciales.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dada una tienda disponible con productos visibles, cuando se abre su catálogo, entonces se muestra la oferta de esa tienda y se puede abrir el detalle de un producto. _(origen: apps/web/app/store/[tenantSlug]/page.tsx)_
- Dado un producto visible, cuando se abre su ficha en la tienda correspondiente, entonces se muestran el nombre, el precio en la moneda del producto y los datos de la ficha que estén disponibles. _(origen: apps/web/app/store/[tenantSlug]/products/[productId]/page.tsx)_
- Dado un producto que no está disponible en el catálogo de la tienda consultada, cuando se abre su enlace de detalle para esa tienda, entonces el sistema indica que no se encuentra. _(origen: apps/web/app/store/[tenantSlug]/products/[productId]/page.tsx)_
