---
id: CDV-HU-047
title: 'Invitar a una persona a mi equipo'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Identidad y acceso']
language: es
related: [CDV-RF-038]
superseded_by:
sources:
  - path: context/architecture/ARCH-001-modules.md
    date: 2026-12-29
  - path: apps/web/tests/users.actions.test.ts
    commit: 4831b5f
  - path: packages/core/src/features/iam/application/use-cases/user-management.use-cases.test.ts
    commit: 6d85aaf
---

# Invitar a una persona a mi equipo

- **Como:** propietario de una tienda
- **Quiero:** crear una invitación con el rol y la modalidad de acceso apropiados
- **Para:** incorporar a otra persona con los permisos que necesita para trabajar en mi tienda. _(origen: context/architecture/ARCH-001-modules.md)_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado un rol de mi tienda, cuando creo una invitación con la modalidad de cuenta, la vigencia y el límite de usos válidos, entonces recibo un enlace que puedo compartir con la persona invitada.
- Dada una invitación emitida que ya no quiero usar, cuando la revoco, entonces deja de estar disponible para incorporar a nuevos integrantes.
- Dado que introduzco una vigencia o un límite de usos fuera del rango permitido, cuando intento crear la invitación, entonces se indican los campos que debo corregir y no se crea el enlace.
