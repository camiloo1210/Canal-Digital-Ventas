---
id: CDV-RF-028
title: 'Configurar precios minoristas y reglas de precio mayorista'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Catálogo e inventario']
language: es
related: []
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: packages/core/src/features/products/application/use-cases/change-product-pricing.use-case.test.ts
    commit: 3c612cc
  - path: packages/core/src/features/products/application/use-cases/update-product.use-case.test.ts
    commit: d2e65b0
  - path: packages/core/src/features/products/application/use-cases/create-product.use-case.test.ts
    commit: d2e65b0
---

# Configurar precios minoristas y reglas de precio mayorista

El personal autorizado puede mantener el precio minorista de un producto y definir, si corresponde, un precio mayorista junto con su cantidad mínima. Los importes se registran en la moneda del producto.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dado un producto con un precio minorista, cuando el personal guarda un nuevo importe válido, entonces el precio se actualiza en la moneda del producto. _(origen: packages/core/src/features/products/application/use-cases/change-product-pricing.use-case.test.ts)_
- Dada una regla mayorista válida con precio y cantidad mínima, cuando el personal la guarda, entonces el sistema conserva ambos valores en la ficha. Si se introduce un precio mayorista sin la cantidad mínima requerida, se rechaza el cambio. _(origen: packages/core/src/features/products/application/use-cases/change-product-pricing.use-case.test.ts)_
