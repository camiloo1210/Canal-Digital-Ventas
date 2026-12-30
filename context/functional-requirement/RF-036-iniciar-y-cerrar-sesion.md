---
id: CDV-RF-036
title: 'Iniciar y cerrar sesión'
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
  - path: apps/web/features/iam/actions/login.actions.ts
    commit: d913719
  - path: apps/web/features/iam/actions/logout.action.ts
    commit: 8422028
---

# Iniciar y cerrar sesión

Los compradores y el personal de tienda pueden iniciar sesión con un método disponible para su cuenta y cerrar la sesión al terminar.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dada una cuenta válida, cuando su titular se autentica con correo y contraseña, con su usuario de tienda y contraseña o mediante Google donde esté disponible, entonces puede continuar al destino autorizado para su cuenta. _(origen: apps/web/features/iam/actions/login.actions.ts)_
- Dada una contraseña incorrecta, cuando el usuario intenta iniciar sesión con ella, entonces se le informa del error y no obtiene una sesión. _(origen: apps/web/features/iam/actions/login.actions.ts)_
- Dada una sesión abierta, cuando el usuario elige cerrar sesión, entonces se termina la sesión y vuelve a una página del canal. _(origen: apps/web/features/iam/actions/logout.action.ts)_
