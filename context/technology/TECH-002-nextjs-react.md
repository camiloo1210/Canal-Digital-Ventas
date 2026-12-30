---
id: CDV-TECH-002
title: 'Next.js y React'
kind: technology
status: current
project: Canal Digital Ventas
stacks: ['Next.js y React']
topics: [general]
language: es
related: []
superseded_by:
sources:
  - path: apps/web/package.json
    commit: d913719
  - path: AGENTS.md
    commit: 8422028
---

# Next.js y React

- **Versión:** Next.js 16.4.5 y React 19.3.1.

## Para qué se usa

Entregar la aplicación web, renderizar las consultas y recibir las mutaciones.

## Convenciones

- Resolver puertos de lectura desde contenedores de inyección de dependencias exclusivos del servidor. Las Server Actions validan las entradas y delegan al núcleo.
- Usar `proxy.ts` con una exportación `proxy`. Consultar la guía de la versión instalada antes de modificar el código de Next.js.

## Qué evitar

- Incluir reglas de negocio o instanciar repositorios directamente en páginas, componentes o acciones.
