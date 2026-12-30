---
id: CDV-HU-049
title: 'Suspender, reactivar o retirar el acceso de un integrante'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Identidad y acceso']
language: es
related: [CDV-RF-041]
superseded_by:
sources:
  - path: context/architecture/ARCH-001-modules.md
    date: 2026-12-29
  - path: packages/core/src/features/iam/application/use-cases/member-account-management.use-cases.test.ts
    commit: 53c9a1f
  - path: apps/web/features/dashboard/queries/dashboard-context.query.ts
    commit: a6b72d5
---

# Suspender, reactivar o retirar el acceso de un integrante

- **Como:** propietario de una tienda
- **Quiero:** controlar el acceso de quienes forman parte de mi equipo
- **Para:** mantener el acceso a la tienda alineado con quién sigue trabajando en ella. _(origen: context/architecture/ARCH-001-modules.md)_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado un integrante con una cuenta gestionada por mi tienda, cuando suspendo su membresía, entonces pierde el acceso al panel de esa tienda. Cuando la reactivo, recupera el acceso según sus permisos.
- Dado un integrante que se unió con su cuenta personal, cuando retiro su membresía, entonces deja de tener acceso al equipo de mi tienda y conserva su cuenta personal.
