---
id: CDV-RF-040
title: 'Asignar roles al equipo de una tienda'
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
  - path: packages/core/src/features/iam/application/use-cases/user-management.use-cases.test.ts
    commit: 6d85aaf
  - path: packages/core/src/features/iam/domain/effective-permissions.ts
    commit: 168acf0
---

# Asignar roles al equipo de una tienda

La persona propietaria de una tienda puede asignar, cambiar o retirar el rol personalizado de un integrante activo en esa tienda. El rol asignado determina los permisos efectivos del integrante según las reglas de acceso del negocio.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dada una membresía activa y un rol de la misma tienda, cuando la persona propietaria guarda la asignación, entonces el integrante queda asociado a ese rol dentro del negocio. _(origen: packages/core/src/features/iam/application/use-cases/user-management.use-cases.test.ts)_
- Dado un integrante cuyo acceso depende de un rol personalizado, cuando se sustituye o se retira ese rol, entonces los permisos efectivos se ajustan al nuevo conjunto asignado. _(origen: packages/core/src/features/iam/domain/effective-permissions.ts)_
- Dada una solicitud de alguien que no es propietario, sobre la membresía del propietario, sobre una membresía suspendida o invitada, o con un rol de otra tienda, cuando se intenta guardar, entonces se rechaza la asignación. _(origen: packages/core/src/features/iam/application/use-cases/user-management.use-cases.test.ts)_
