---
id: CDV-RF-050
title: 'Gestionar el enlace público de la tienda'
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
  - path: apps/web/features/store-settings/components/store-settings-form.tsx
    commit: 6132e0e
  - path: apps/web/tests/store-settings.actions.test.ts
    commit: 99db992
  - path: packages/core/src/features/tenants/application/use-cases/update-tenant-branding.use-case.test.ts
    commit: aa93b0c
---

# Gestionar el enlace público de la tienda

El personal autorizado puede consultar y compartir el enlace público vigente, y cambiar el identificador de la tienda dentro de esa dirección cuando el nuevo valor está disponible.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dada una tienda con dirección pública configurada, cuando el personal abre su configuración, entonces puede consultar, copiar y abrir el enlace vigente. _(origen: apps/web/features/store-settings/components/store-settings-form.tsx)_
- Dado un nuevo identificador válido y disponible, cuando el personal autorizado confirma el cambio, entonces la tienda usa la nueva dirección pública y el enlace anterior deja de identificarla. _(origen: apps/web/tests/store-settings.actions.test.ts)_
- Dado un identificador que ya utiliza otra tienda, cuando se intenta guardar, entonces el sistema informa del conflicto y conserva la dirección vigente. _(origen: packages/core/src/features/tenants/application/use-cases/update-tenant-branding.use-case.test.ts)_
