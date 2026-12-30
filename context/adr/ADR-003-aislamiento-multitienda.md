---
id: CDV-ADR-003
title: 'Aislamiento de acceso entre tiendas'
kind: adr
status: current
project: Canal Digital Ventas
stacks: []
topics: [general]
language: es
related: [CDV-RNF-001]
superseded_by:
sources:
  - path: AGENTS.md
    commit: 8422028
  - path: packages/core/src/__tests__/rls-security.integration.test.ts
    commit: 1766135
---

# Aislamiento de acceso entre tiendas

## Contexto

Una identidad puede participar en varios negocios y el acceso a sus recursos depende de la membresía y los permisos del negocio correspondiente. _(origen: AGENTS.md)_

## Decisión

Autorizar las operaciones en la aplicación para la tienda correspondiente y aplicar políticas RLS en PostgreSQL para controlar el acceso a las filas. _(origen: AGENTS.md)_

## Alternativas

Las fuentes revisadas no registran alternativas evaluadas.

## Consecuencias

<!-- prettier-ignore -->
Los cambios en el acceso se comprueban tanto en los repositorios como en las políticas de base de datos. Las pruebas revisadas cubren el rechazo de acceso entre tiendas en el catálogo. _(origen: packages/core/src/__tests__/rls-security.integration.test.ts)_
