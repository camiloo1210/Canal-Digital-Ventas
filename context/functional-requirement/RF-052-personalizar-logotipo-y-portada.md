---
id: CDV-RF-052
title: 'Personalizar el logotipo y la portada de la tienda'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Tiendas y directorio']
language: es
related: [CDV-RNF-001]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: apps/web/features/store-settings/actions/store-settings.actions.ts
    commit: 99db992
  - path: packages/core/src/features/tenants/application/use-cases/update-tenant-branding.use-case.test.ts
    commit: aa93b0c
  - path: apps/web/tests/store-directory.test.tsx
    commit: f96852b
---

# Personalizar el logotipo y la portada de la tienda

El personal autorizado puede agregar, reemplazar o retirar el logotipo y la imagen de portada de su tienda.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dado un logotipo o una portada válidos, cuando el personal autorizado guarda la imagen en la configuración de su tienda, entonces se actualiza la imagen correspondiente sin borrar la otra a menos que también se solicite retirarla. _(origen: packages/core/src/features/tenants/application/use-cases/update-tenant-branding.use-case.test.ts)_
- Dada una imagen que no cumple las condiciones de carga, cuando el personal intenta guardar, entonces el sistema señala el error y conserva las imágenes guardadas. _(origen: apps/web/features/store-settings/actions/store-settings.actions.ts)_
- Dadas tiendas con portadas diferentes o sin portada, cuando el comprador consulta el directorio, entonces cada ficha muestra la portada de su propia tienda cuando está configurada. _(origen: apps/web/tests/store-directory.test.tsx)_
