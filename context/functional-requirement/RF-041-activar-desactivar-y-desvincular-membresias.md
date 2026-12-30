---
id: CDV-RF-041
title: 'Activar, desactivar y desvincular membresías'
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
  - path: packages/core/src/features/iam/application/use-cases/member-account-management.use-cases.test.ts
    commit: 53c9a1f
---

# Activar, desactivar y desvincular membresías

La persona propietaria puede suspender y reactivar la membresía de una cuenta gestionada por su tienda. También puede desvincular a un integrante del equipo sin eliminar su cuenta personal.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dada una cuenta gestionada por la tienda, cuando la persona propietaria suspende su membresía, entonces el integrante pierde el acceso al panel de esa tienda. Al reactivarla, puede volver a acceder según sus permisos. _(origen: packages/core/src/features/iam/application/use-cases/member-account-management.use-cases.test.ts)_
- Dada una cuenta personal que pertenece al equipo, cuando la persona propietaria la desvincula, entonces se elimina su membresía en esa tienda y la cuenta personal sigue disponible. _(origen: packages/core/src/features/iam/application/use-cases/member-account-management.use-cases.test.ts)_
- Dada una solicitud para desvincular a la persona propietaria o suspender una cuenta personal mediante los controles de cuentas gestionadas, cuando se solicita el cambio, entonces se rechaza. _(origen: packages/core/src/features/iam/application/use-cases/member-account-management.use-cases.test.ts)_
