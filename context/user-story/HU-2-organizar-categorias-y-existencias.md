---
id: CDV-HU-2
title: 'Organizar mis productos por categoría y mantener sus existencias'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Catálogo e inventario']
language: es
related: [CDV-RF-026, CDV-RF-027]
superseded_by:
sources:
  - document: 'Quill HU-2 (Jira CDV-2, quill-md d6b9331)'
    date: 2026-12-02
  - path: packages/core/src/features/categories/application/use-cases/archive-category.use-case.test.ts
    commit: c180eb0
  - path: packages/core/src/features/products/application/use-cases/adjust-product-stock.use-case.test.ts
    commit: 3c612cc
---

# Organizar mis productos por categoría y mantener sus existencias

- **Como:** integrante del personal de tienda con permiso para gestionar el catálogo
- **Quiero:** organizar los productos por categoría y actualizar la cantidad disponible
- **Para:** mantener el catálogo alineado con las existencias de mi tienda. _(origen: documento: Quill HU-2 (Jira CDV-2, quill-md d6b9331))_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dada una categoría con productos cuya asociación impide archivarla, cuando intento retirarla, entonces el sistema rechaza el archivo y conserva la categoría.
- Dado un producto activo del que ya no quedan unidades, cuando actualizo sus existencias a cero, entonces el panel lo identifica como Agotado.
- Dado un producto agotado que vuelve a tener unidades, cuando registro la cantidad repuesta, entonces recupera el estado activo.
