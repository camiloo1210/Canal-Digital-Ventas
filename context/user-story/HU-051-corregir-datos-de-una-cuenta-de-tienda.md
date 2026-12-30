---
id: CDV-HU-051
title: 'Corregir el nombre o restablecer la contraseña de una cuenta de tienda'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Identidad y acceso']
language: es
related: [CDV-RF-044]
superseded_by:
sources:
  - path: context/architecture/ARCH-001-modules.md
    date: 2026-12-29
  - path: apps/web/tests/users.member-accounts.actions.test.ts
    commit: 4831b5f
  - path: packages/core/src/features/iam/application/use-cases/member-account-management.use-cases.test.ts
    commit: 53c9a1f
---

# Corregir el nombre o restablecer la contraseña de una cuenta de tienda

- **Como:** propietario de una tienda
- **Quiero:** corregir el nombre de una cuenta gestionada o restablecer su contraseña
- **Para:** mantener identificado a cada integrante y ayudarlo a volver al panel si pierde el acceso. _(origen: context/architecture/ARCH-001-modules.md)_
- **Prioridad:** importante

## Criterios de aceptación

- Dada una cuenta gestionada por mi tienda cuyo nombre es incorrecto, cuando guardo un nombre válido, entonces la cuenta muestra el nombre corregido y mantiene su identificador de inicio de sesión.
- Dada una cuenta gestionada por mi tienda, cuando restablezco su contraseña con un valor válido, entonces la cuenta puede usar la nueva contraseña y el panel me avisa si no se pudieron revocar las sesiones anteriores.
- Dada una cuenta personal de un integrante, cuando intento administrarla como una cuenta gestionada, entonces el sistema rechaza el cambio de nombre o contraseña.
