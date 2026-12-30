---
id: CDV-RF-037
title: 'Acceder al panel de una tienda según la membresía activa y sus permisos'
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
  - path: apps/web/features/dashboard/queries/dashboard-context.query.ts
    commit: a6b72d5
  - path: apps/web/tests/switch-tenant.action.test.ts
    commit: 4831b5f
---

# Acceder al panel de una tienda según la membresía activa y sus permisos

Una persona autenticada puede operar en los paneles de las tiendas donde tiene una membresía activa. Las funciones que puede usar dependen de sus permisos efectivos para la tienda seleccionada.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dada una persona con membresías activas en varias tiendas, cuando elige una de ellas, entonces el panel usa esa tienda como contexto de operación. _(origen: apps/web/tests/switch-tenant.action.test.ts)_
- Dada una tienda sin membresía activa para la persona autenticada, cuando intenta seleccionarla o abrir su panel, entonces no obtiene acceso al contexto de esa tienda. _(origen: apps/web/features/dashboard/queries/dashboard-context.query.ts)_
- Dado un integrante activo sin el permiso requerido para una sección del panel, cuando intenta abrir esa sección, entonces se deniega el acceso. _(origen: apps/web/features/dashboard/queries/dashboard-context.query.ts)_
