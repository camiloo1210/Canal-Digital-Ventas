---
id: CDV-RF-043
title: 'Consultar el directorio del equipo'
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
  - path: apps/web/features/users/components/users-screen.tsx
    commit: fb6adbd
  - path: apps/web/features/users/components/members-panel.tsx
    commit: cebee75
---

# Consultar el directorio del equipo

La persona propietaria puede consultar el equipo de su tienda y revisar los datos de cuenta, el estado de la membresía y el rol de cada integrante.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dada una tienda con integrantes, cuando su propietario abre el directorio del equipo, entonces puede identificar cada cuenta y consultar su estado y rol dentro de esa tienda. _(origen: apps/web/features/users/components/members-panel.tsx)_
- Dada una persona que no es propietaria de la tienda, cuando intenta abrir la gestión del equipo, entonces el sistema deniega el acceso al directorio. _(origen: apps/web/features/users/components/users-screen.tsx)_
