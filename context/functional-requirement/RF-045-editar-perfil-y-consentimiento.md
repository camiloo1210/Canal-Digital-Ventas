---
id: CDV-RF-045
title: 'Editar el perfil propio y el consentimiento para datos demográficos'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Identidad y acceso']
language: es
related: []
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: apps/web/features/users/actions/profile.actions.ts
    commit: a9b4bc3
  - path: packages/core/src/features/iam/application/use-cases/update-own-profile.use-case.ts
    commit: 53c9a1f
  - path: packages/core/src/features/iam/infrastructure/postgres/postgres-user-profile.repository.ts
    commit: 2df37f0
---

# Editar el perfil propio y el consentimiento para datos demográficos

Una persona autenticada puede actualizar su nombre y apellido y elegir si otorga o retira su consentimiento para datos demográficos.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dada una persona autenticada, cuando guarda un nombre y un apellido válidos, entonces el cambio se aplica a su propio perfil. Las solicitudes sin sesión se rechazan. _(origen: apps/web/features/users/actions/profile.actions.ts)_
- Dada una persona que otorga consentimiento desde su perfil, cuando guarda, entonces se registra el consentimiento con la fecha correspondiente. Cuando lo retira, se desactiva y se elimina la fecha de consentimiento del perfil. _(origen: packages/core/src/features/iam/application/use-cases/update-own-profile.use-case.ts)_
- Dada una persona que retira su consentimiento, cuando se actualiza el perfil, entonces las muestras anteriores, que se guardaron sin vínculo con su identidad, se conservan. _(origen: packages/core/src/features/iam/infrastructure/postgres/postgres-user-profile.repository.ts)_
