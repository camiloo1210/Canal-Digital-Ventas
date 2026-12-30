---
id: CDV-RF-051
title: 'Buscar tiendas activas en el directorio y abrir sus catálogos'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Tiendas y directorio']
language: es
related: []
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: apps/web/app/(buyer)/page.tsx
    commit: f96852b
  - path: packages/core/src/features/tenants/infrastructure/repositories/postgres-public-tenant-directory-read.adapter.ts
    commit: aa93b0c
  - path: apps/web/tests/store-directory.test.tsx
    commit: f96852b
---

# Buscar tiendas activas en el directorio y abrir sus catálogos

El comprador autenticado puede explorar las tiendas activas, buscarlas por su nombre o por el identificador de su dirección pública y abrir el catálogo de la tienda elegida.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dado un comprador con sesión iniciada, cuando abre el directorio sin búsqueda, entonces puede explorar las tiendas activas y abrir el catálogo de una tienda desde su ficha. _(origen: apps/web/tests/store-directory.test.tsx)_
- Dada una búsqueda por nombre o por identificador de la dirección pública, cuando se consulta el directorio, entonces solo aparecen las tiendas activas que coinciden. Al cambiar de página se conserva la búsqueda. _(origen: packages/core/src/features/tenants/infrastructure/repositories/postgres-public-tenant-directory-read.adapter.ts)_
- Dada una visita sin sesión iniciada, cuando intenta abrir el directorio, entonces el sistema la dirige a iniciar sesión. _(origen: apps/web/app/(buyer)/page.tsx)_
