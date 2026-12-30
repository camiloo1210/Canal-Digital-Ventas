---
id: CDV-TECH-003
title: 'PostgreSQL y Supabase'
kind: technology
status: current
project: Canal Digital Ventas
stacks: ['PostgreSQL y Supabase']
topics: [general]
language: es
related: []
superseded_by:
sources:
  - path: packages/core/package.json
    commit: cebee75
  - path: AGENTS.md
    commit: 8422028
---

# PostgreSQL y Supabase

- **Versión:** Cliente `@supabase/supabase-js` 2.119.0 y driver `postgres` declarado como ^3.4.9. La versión del servidor gestionado depende del despliegue.

## Para qué se usa

Persistir datos, autenticar usuarios y aplicar políticas de acceso por fila.

## Convenciones

- Ejecutar las mutaciones que abarcan varios repositorios mediante `TransactionManagerPort` y reutilizar la conexión de la transacción.
- Aplicar las políticas RLS mediante migraciones. Mantener la autorización por tienda y la identidad del actor en el servidor.

## Qué evitar

- Trasladar a un RPC monolítico la creación o mutación de un agregado de negocio.
