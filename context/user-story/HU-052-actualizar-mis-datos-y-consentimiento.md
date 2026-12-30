---
id: CDV-HU-052
title: 'Actualizar mis datos y mi consentimiento demográfico'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Identidad y acceso']
language: es
related: [CDV-RF-045]
superseded_by:
sources:
  - path: context/architecture/ARCH-001-modules.md
    date: 2026-12-29
  - path: apps/web/features/users/actions/profile.actions.ts
    commit: a9b4bc3
  - path: packages/core/src/features/iam/application/use-cases/user-management.use-cases.test.ts
    commit: 6d85aaf
---

# Actualizar mis datos y mi consentimiento demográfico

- **Como:** comprador o integrante del personal de tienda
- **Quiero:** corregir mis datos de perfil y decidir si otorgo o retiro mi consentimiento demográfico
- **Para:** mantener mis datos de cuenta al día y controlar mi participación demográfica. _(origen: context/architecture/ARCH-001-modules.md)_
- **Prioridad:** importante

## Criterios de aceptación

- Dado que inicié sesión y corrijo mi nombre o apellido con un valor válido, cuando guardo el formulario, entonces mi perfil muestra el cambio.
- Dado que se rechaza un nombre o apellido que ingresé, cuando intento guardar, entonces veo qué campo debo corregir y conservo los valores escritos.
- Dado que había otorgado consentimiento demográfico, cuando desmarco la opción y guardo, entonces el perfil refleja que retiré el consentimiento.
