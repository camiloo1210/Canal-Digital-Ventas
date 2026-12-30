---
id: CDV-RF-049
title: 'Actualizar el nombre y la descripción de la tienda'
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
  - path: packages/core/src/features/tenants/application/use-cases/update-tenant-branding.use-case.test.ts
    commit: aa93b0c
  - path: apps/web/features/store-settings/actions/store-settings.actions.ts
    commit: 99db992
---

# Actualizar el nombre y la descripción de la tienda

El personal con permiso para gestionar la tienda puede cambiar el nombre y la descripción que identifican el negocio ante el comprador.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dada una tienda vigente y una edición válida de su nombre o descripción, cuando el personal autorizado guarda el cambio, entonces se actualizan los datos de esa tienda. Si la dirección y las imágenes no se editaron, se conservan. _(origen: packages/core/src/features/tenants/application/use-cases/update-tenant-branding.use-case.test.ts)_
- Dada una edición basada en una versión desactualizada o una persona sin permiso para gestionar la tienda, cuando se solicita el cambio, entonces se rechaza y se conservan los datos vigentes. _(origen: packages/core/src/features/tenants/application/use-cases/update-tenant-branding.use-case.test.ts)_
