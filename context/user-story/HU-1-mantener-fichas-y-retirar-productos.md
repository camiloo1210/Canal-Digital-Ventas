---
id: CDV-HU-1
title: 'Mantener las fichas y retirar productos del catálogo de mi tienda'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Catálogo e inventario']
language: es
related: [CDV-RF-024, CDV-RF-025]
superseded_by:
sources:
  - document: 'Quill HU-1 (Jira CDV-1, quill-md d6b9331)'
    date: 2026-12-02
  - path: packages/core/src/features/products/application/use-cases/create-product.use-case.test.ts
    commit: d2e65b0
  - path: packages/core/src/features/products/application/use-cases/update-product.use-case.test.ts
    commit: d2e65b0
  - path: packages/core/src/features/products/domain/entities/product.entity.ts
    commit: 2dcce9c
  - path: supabase/migrations/20261110070000_buyer_wholesale.sql
    commit: 95ccac7
---

# Mantener las fichas y retirar productos del catálogo de mi tienda

- **Como:** integrante del personal de tienda con permiso para gestionar el catálogo
- **Quiero:** crear y editar fichas y archivar o restaurar productos de mi tienda
- **Para:** mantener actualizada la oferta que ven mis compradores. _(origen: documento: Quill HU-1 (Jira CDV-1, quill-md d6b9331))_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dada una categoría válida de mi tienda, cuando guardo una ficha nueva con su nombre y SKU, entonces aparece el producto en mi catálogo de administración.
- Dada una ficha que otra persona ya actualizó, cuando intento guardar mi edición desde la versión anterior, entonces se rechaza el cambio y se conserva la ficha vigente.
- Dado un producto publicado que ya no quiero ofrecer, cuando lo archivo, entonces deja de aparecer en el catálogo comercial y puedo recuperarlo desde su ficha archivada. Si lo restauro con existencias y su categoría sigue activa, puede volver a aparecer en la oferta.
