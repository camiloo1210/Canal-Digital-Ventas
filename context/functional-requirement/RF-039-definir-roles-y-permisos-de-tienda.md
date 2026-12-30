---
id: CDV-RF-039
title: 'Definir roles de tienda con permisos específicos'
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
  - path: apps/web/features/users/actions/roles.actions.ts
    commit: 4831b5f
  - path: packages/core/src/features/iam/application/use-cases/user-management.use-cases.test.ts
    commit: 6d85aaf
---

# Definir roles de tienda con permisos específicos

La persona propietaria puede crear y editar roles de su tienda con un conjunto de permisos específicos. Puede retirar los roles personalizados que no estén asignados.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dada una persona propietaria y una combinación válida de nombre y permisos, cuando crea o edita un rol de su tienda, entonces se guarda el conjunto de permisos seleccionado para ese rol. _(origen: packages/core/src/features/iam/application/use-cases/user-management.use-cases.test.ts)_
- Dada una solicitud de una persona que no es propietaria o un nombre de rol duplicado dentro de la tienda, cuando se intenta guardar el rol, entonces se rechaza el cambio. _(origen: packages/core/src/features/iam/application/use-cases/user-management.use-cases.test.ts)_
- Dado un rol predeterminado o que aún tiene integrantes asignados, cuando se intenta retirarlo, entonces se conserva el rol y se rechaza la eliminación. _(origen: packages/core/src/features/iam/application/use-cases/user-management.use-cases.test.ts)_
