---
id: CDV-RF-044
title: 'Administrar el nombre y la contraseña de cuentas de tienda gestionadas'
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
  - path: apps/web/tests/users.member-accounts.actions.test.ts
    commit: 4831b5f
---

# Administrar el nombre y la contraseña de cuentas de tienda gestionadas

La persona propietaria puede cambiar el nombre de una cuenta gestionada por su tienda y restablecer su contraseña. La operación se limita a las cuentas de tienda bajo su gestión.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dada una cuenta gestionada por la tienda, cuando la persona propietaria guarda un nombre válido, entonces el nuevo nombre queda asociado a esa cuenta. _(origen: packages/core/src/features/iam/application/use-cases/member-account-management.use-cases.test.ts)_
- Dada una cuenta gestionada cuyo acceso puede administrar la tienda, cuando la persona propietaria restablece su contraseña con un valor válido, entonces se cambia la contraseña y se intenta revocar las sesiones previas. Si solo falla la revocación, se informa del resultado al propietario. _(origen: apps/web/tests/users.member-accounts.actions.test.ts)_
- Dada una cuenta personal, una cuenta gestionada por otra tienda o una solicitud de alguien que no es propietario, cuando se intenta cambiar su nombre o restablecer su contraseña desde los controles de gestión, entonces se rechaza la operación. _(origen: packages/core/src/features/iam/application/use-cases/member-account-management.use-cases.test.ts)_
