---
id: CDV-HU-19
title: 'Definir qué puede hacer cada rol de mi tienda'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Identidad y acceso']
language: es
related: [CDV-RF-039]
superseded_by:
sources:
  - document: 'Quill HU-19 (Jira CDV-19, quill-md d6b9331)'
    date: 2026-12-02
  - path: packages/core/src/features/iam/application/use-cases/user-management.use-cases.test.ts
    commit: 6d85aaf
---

# Definir qué puede hacer cada rol de mi tienda

- **Como:** propietario de una tienda
- **Quiero:** elegir los permisos de cada rol de mi tienda
- **Para:** habilitar las acciones que necesita cada puesto. _(origen: documento: Quill HU-19 (Jira CDV-19, quill-md d6b9331))_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado un rol de mi tienda, cuando cambio su conjunto de permisos y guardo, entonces al volver a editarlo veo los permisos que seleccioné.
- Dado que ya existe un rol con el nombre que elegí para un rol nuevo, cuando intento guardarlo, entonces recibo un aviso y el rol existente conserva su configuración.
