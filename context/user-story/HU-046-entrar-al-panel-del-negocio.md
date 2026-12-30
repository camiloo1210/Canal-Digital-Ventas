---
id: CDV-HU-046
title: 'Entrar al panel del negocio en el que voy a trabajar'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Identidad y acceso']
language: es
related: [CDV-RF-037]
superseded_by:
sources:
  - path: context/architecture/ARCH-001-modules.md
    date: 2026-12-29
  - path: apps/web/features/dashboard/queries/dashboard-context.query.ts
    commit: a6b72d5
  - path: apps/web/tests/switch-tenant.action.test.ts
    commit: 4831b5f
---

# Entrar al panel del negocio en el que voy a trabajar

- **Como:** integrante del personal de tienda
- **Quiero:** elegir entre los negocios en los que tengo una membresía activa
- **Para:** trabajar con el catálogo, los pedidos y las funciones autorizadas de la tienda correcta. _(origen: context/architecture/ARCH-001-modules.md)_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado que tengo membresías activas en dos tiendas, cuando cambio de negocio desde el panel, entonces la tienda seleccionada se usa como contexto para el trabajo siguiente.
- Dado que mi membresía en una tienda ya no está activa, cuando intento seleccionarla, entonces el sistema rechaza el cambio y no guarda esa tienda como predeterminada.
- Dado que soy integrante activo de una tienda pero me falta el permiso para una sección, cuando intento abrirla desde su enlace, entonces el panel deniega el acceso a esa sección.
