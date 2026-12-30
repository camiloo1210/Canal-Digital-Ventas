---
id: CDV-HU-058
title: 'Encontrar una tienda y abrir su catálogo'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Tiendas y directorio']
language: es
related: [CDV-RF-051]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: apps/web/tests/store-directory.test.tsx
    commit: f96852b
  - path: packages/core/src/features/tenants/infrastructure/repositories/postgres-public-tenant-directory-read.adapter.ts
    commit: aa93b0c
---

# Encontrar una tienda y abrir su catálogo

- **Como:** comprador
- **Quiero:** buscar una tienda en el directorio y abrir su catálogo
- **Para:** encontrar la oferta comercial del negocio que quiero visitar. _(origen: context/scope/scope.md)_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado que inicié sesión y conozco parte del nombre o del identificador público de una tienda activa, cuando la busco en el directorio y elijo su ficha, entonces se abre el catálogo de esa tienda.
- Dada una búsqueda que no devuelve tiendas, cuando consulto el resultado, entonces el directorio informa que no hubo coincidencias y ofrece volver a ver todas las tiendas.
