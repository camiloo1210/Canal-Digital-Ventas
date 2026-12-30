---
id: CDV-HU-7
title: 'Explorar los productos de una categoría'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Catálogo e inventario']
language: es
related: [CDV-RF-032]
superseded_by:
sources:
  - document: 'Quill HU-7 (Jira CDV-7, quill-md d6b9331)'
    date: 2026-12-02
  - path: supabase/migrations/20261110070000_buyer_wholesale.sql
    commit: 95ccac7
  - path: apps/web/features/store/components/store-category-nav.tsx
    commit: 3d8b30f
---

# Explorar los productos de una categoría

- **Como:** comprador
- **Quiero:** filtrar el catálogo de la tienda por una categoría
- **Para:** recorrer la familia de productos que me interesa. _(origen: documento: Quill HU-7 (Jira CDV-7, quill-md d6b9331))_
- **Prioridad:** importante

## Criterios de aceptación

- Dado que ya ingresé un texto de búsqueda, cuando selecciono una categoría, entonces el listado conserva el texto y presenta los productos que coinciden con ambos filtros.
- Dado que tengo una categoría seleccionada y un texto de búsqueda, cuando quito el filtro de categoría, entonces puedo ver coincidencias del texto en el resto del catálogo.
