---
id: CDV-HU-044
title: 'Crear mi cuenta para comprar'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Identidad y acceso']
language: es
related: [CDV-RF-035]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: apps/web/features/iam/actions/signup.actions.ts
    commit: d913719
  - path: apps/web/tests/signup-customer.test.tsx
    commit: d913719
---

# Crear mi cuenta para comprar

- **Como:** comprador
- **Quiero:** registrar una cuenta con mi correo y contraseña
- **Para:** hacer pedidos con mi propia identidad y volver a consultar mis compras. _(origen: context/scope/scope.md)_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado un correo nuevo y una contraseña válida, cuando envío el registro y la cuenta necesita confirmación por correo, entonces se me indica que confirme la cuenta antes de iniciar sesión.
- Dado que mi correo ya está registrado, cuando intento crear otra cuenta con él, entonces el formulario me indica que el correo ya está en uso y no crea otra cuenta.
- Dado que el correo o la contraseña no cumple el formato requerido, cuando envío el formulario, entonces el sistema señala los campos que debo corregir antes de crear la cuenta.
