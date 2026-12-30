---
id: CDV-HU-045
title: 'Iniciar y cerrar mi sesión'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Identidad y acceso']
language: es
related: [CDV-RF-036]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: apps/web/features/iam/actions/login.actions.ts
    commit: d913719
  - path: apps/web/features/iam/actions/logout.action.ts
    commit: 8422028
---

# Iniciar y cerrar mi sesión

- **Como:** comprador o integrante del personal de tienda
- **Quiero:** entrar con el método de mi cuenta y salir al terminar
- **Para:** continuar mis compras o mi trabajo con mi identidad y evitar que la sesión quede abierta al dejar el dispositivo. _(origen: context/scope/scope.md)_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dada una cuenta de tienda habilitada para iniciar sesión con un usuario y contraseña, cuando ingreso esos datos válidos, entonces se abre mi sesión.
- Dada una cuenta con contraseña, cuando ingreso una contraseña incorrecta, entonces veo un aviso de credenciales inválidas y no se abre una sesión.
- Dada una sesión abierta, cuando elijo cerrar sesión y vuelvo a una página privada, entonces se me pide iniciar sesión de nuevo.
