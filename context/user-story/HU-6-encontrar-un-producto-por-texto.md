---
id: CDV-HU-6
title: 'Encontrar un producto por texto'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Catálogo e inventario']
language: es
related: [CDV-RF-032]
superseded_by:
sources:
  - document: 'Quill HU-6 (Jira CDV-6, quill-md d6b9331)'
    date: 2026-12-02
  - path: supabase/migrations/20261110070000_buyer_wholesale.sql
    commit: 95ccac7
  - path: apps/web/features/store/components/store-product-grid.tsx
    commit: 3d8b30f
---

# Encontrar un producto por texto

- **Como:** comprador
- **Quiero:** buscar por el nombre de un producto en el catálogo de una tienda
- **Para:** encontrar el artículo que busco sin recorrer todo el catálogo. _(origen: documento: Quill HU-6 (Jira CDV-6, quill-md d6b9331))_
- **Prioridad:** importante

## Criterios de aceptación

- Dado que parte del nombre de un producto visible coincide con el texto que escribo, cuando se aplica la búsqueda, entonces ese producto puede aparecer entre los resultados aunque use mayúsculas distintas.
- Dado un texto sin coincidencias, cuando se aplica la búsqueda, entonces el catálogo muestra que no se encontraron productos para esa consulta.
