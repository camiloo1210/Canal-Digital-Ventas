---
id: CDV-RF-042
title: 'Activar o desactivar el modo mayorista desde la cuenta del comprador'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Identidad y acceso']
language: es
related: [CDV-RNF-001]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: apps/web/features/users/actions/wholesale.actions.ts
    commit: 35073c3
  - path: packages/core/src/__tests__/b2b-wholesale-authorization.integration.test.ts
    commit: b3f4c06
---

# Activar o desactivar el modo mayorista desde la cuenta del comprador

El comprador autenticado puede habilitar o deshabilitar el modo mayorista en su propia cuenta. Al consultar el catálogo se aplican las reglas mayoristas que correspondan a su autorización.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

<!-- prettier-ignore -->
- Dado un comprador autenticado en su cuenta, cuando activa o desactiva el modo mayorista, entonces se guarda la preferencia para esa misma identidad. _(origen: apps/web/features/users/actions/wholesale.actions.ts)_
- Dado un comprador cuya autorización mayorista depende de ese modo, cuando activa la preferencia, entonces puede consultar las reglas mayoristas del producto en el catálogo y en su detalle. Al desactivar el modo, esas reglas se ocultan para ese comprador. _(origen: packages/core/src/__tests__/b2b-wholesale-authorization.integration.test.ts)_
- Dada una solicitud sin sesión autenticada, cuando se intenta cambiar el modo, entonces se rechaza y no se guarda ninguna preferencia. _(origen: apps/web/features/users/actions/wholesale.actions.ts)_
