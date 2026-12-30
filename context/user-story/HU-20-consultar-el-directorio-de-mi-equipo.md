---
id: CDV-HU-20
title: 'Consultar quién forma parte de mi equipo'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Identidad y acceso']
language: es
related: [CDV-RF-043]
superseded_by:
sources:
  - document: 'Quill HU-20 (Jira CDV-20, quill-md d6b9331)'
    date: 2026-12-02
  - path: apps/web/features/users/components/members-panel.tsx
    commit: cebee75
  - path: apps/web/features/users/components/users-screen.tsx
    commit: fb6adbd
---

# Consultar quién forma parte de mi equipo

- **Como:** propietario de una tienda
- **Quiero:** consultar el tipo de cuenta, el rol y el estado de cada integrante
- **Para:** revisar quién tiene acceso a mi negocio y en qué condiciones. _(origen: documento: Quill HU-20 (Jira CDV-20, quill-md d6b9331))_
- **Prioridad:** importante

## Criterios de aceptación

- Dado que mi equipo tiene cuentas personales y cuentas gestionadas por la tienda, cuando abro el directorio, entonces puedo distinguir el tipo de cuenta, el estado y el rol de cada integrante.
- Dado que una membresía está suspendida, cuando reviso el directorio, entonces su estado se muestra junto al rol que tenía asignado.
