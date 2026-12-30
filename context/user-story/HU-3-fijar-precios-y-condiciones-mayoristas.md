---
id: CDV-HU-3
title: 'Fijar los precios minoristas y las condiciones de venta al por mayor'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Catálogo e inventario']
language: es
related: [CDV-RF-028]
superseded_by:
sources:
  - document: 'Quill HU-3 (Jira CDV-3, quill-md d6b9331)'
    date: 2026-12-02
  - path: packages/core/src/features/products/application/use-cases/change-product-pricing.use-case.test.ts
    commit: 3c612cc
  - path: packages/core/src/features/products/application/use-cases/update-product.use-case.test.ts
    commit: d2e65b0
---

# Fijar los precios minoristas y las condiciones de venta al por mayor

- **Como:** integrante del personal de tienda con permiso para gestionar el catálogo
- **Quiero:** configurar el precio minorista y el importe y mínimo de compra del precio mayorista
- **Para:** publicar las condiciones de venta que corresponden a cada producto. _(origen: documento: Quill HU-3 (Jira CDV-3, quill-md d6b9331))_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado un producto con una regla mayorista activa, cuando guardo un nuevo precio mayorista y una cantidad mínima válida, entonces la ficha conserva ambos valores actualizados en la moneda del producto.
- Dado un producto con un precio minorista válido, cuando intento guardar un precio mayorista positivo sin una cantidad mínima, entonces se rechaza la edición y se conservan los valores anteriores.
- Dado un producto que dejará de ofrecerse al por mayor, cuando retiro el precio y el mínimo mayorista, entonces la ficha conserva el precio minorista y queda sin esa regla mayorista.
