---
id: CDV-HU-18
title: 'Asignar un rol a un integrante de mi equipo'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Identidad y acceso']
language: es
related: [CDV-RF-040]
superseded_by:
sources:
  - document: 'Quill HU-18 (Jira CDV-18, quill-md d6b9331)'
    date: 2026-12-02
  - path: packages/core/src/features/iam/application/use-cases/user-management.use-cases.test.ts
    commit: 6d85aaf
  - path: packages/core/src/features/iam/domain/effective-permissions.ts
    commit: 168acf0
---

# Asignar un rol a un integrante de mi equipo

- **Como:** propietario de una tienda
- **Quiero:** asignar o cambiar el rol de un integrante activo de mi equipo
- **Para:** darle acceso a las funciones que necesita en mi negocio. _(origen: documento: Quill HU-18 (Jira CDV-18, quill-md d6b9331))_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado un integrante activo cuyo acceso depende de un rol personalizado, cuando sustituyo ese rol por otro de mi tienda, entonces su acceso se ajusta a los permisos del nuevo rol en esa tienda.
- Dado un integrante suspendido, cuando intento asignarle otro rol, entonces el sistema rechaza la operación y conserva su asignación anterior.
