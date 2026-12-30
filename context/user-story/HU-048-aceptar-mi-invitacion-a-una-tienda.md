---
id: CDV-HU-048
title: 'Aceptar mi invitación y obtener acceso a la tienda'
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
  - path: apps/web/tests/users.invite-modes.test.ts
    commit: ba275c6
  - path: apps/web/tests/auth-callback.invite.test.ts
    commit: 4831b5f
  - path: apps/web/tests/users.actions.test.ts
    commit: 4831b5f
---

# Aceptar mi invitación y obtener acceso a la tienda

- **Como:** persona invitada a un equipo de tienda
- **Quiero:** aceptar la invitación con la modalidad de cuenta indicada
- **Para:** acceder al negocio que me invitó y empezar a trabajar con mi rol. _(origen: context/architecture/ARCH-001-modules.md)_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dada una invitación válida para incorporarme con Google, cuando inicio sesión con Google y se completa la aceptación, entonces mi cuenta se incorpora a la tienda y puedo acceder al panel.
- Dada una invitación para crear una cuenta gestionada por la tienda, cuando intento aceptarla con una cuenta personal incompatible, entonces no obtengo la membresía y puedo volver a usar la modalidad indicada.
- Dado un enlace de invitación que ya no es válido, cuando intento registrarme mediante ese enlace, entonces no se crea una cuenta ni se me incorpora al equipo.
