---
id: CDV-HU-041
title: 'Mantener las imágenes de un producto'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Catálogo e inventario']
language: es
related: [CDV-RF-031]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: packages/core/src/features/products/domain/entities/product-gallery.test.ts
    commit: 556cc71
---

# Mantener las imágenes de un producto

- **Como:** integrante del personal de tienda con permiso para gestionar el catálogo
- **Quiero:** elegir qué imágenes conserva la ficha y cuál queda como portada
- **Para:** mostrar el aspecto actual del producto a quienes están evaluando comprarlo. _(origen: context/scope/scope.md)_
- **Prioridad:** importante

## Criterios de aceptación

- Dada una ficha con varias imágenes, cuando quito la portada y guardo las demás, entonces deja de mostrarse la imagen retirada y la primera de las imágenes conservadas pasa a ser la portada.
- Dada una ficha que ya tiene ocho imágenes, cuando intento guardar una novena sin retirar ninguna de las actuales, entonces se rechaza la edición y se conservan las ocho imágenes.
