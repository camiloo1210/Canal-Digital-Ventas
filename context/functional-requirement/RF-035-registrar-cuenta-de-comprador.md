---
id: CDV-RF-035
title: 'Registrar una cuenta de comprador'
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
  - path: apps/web/features/iam/actions/signup.actions.ts
    commit: d913719
  - path: apps/web/features/iam/actions/signup-client.actions.ts
    commit: 07aaec3
---

# Registrar una cuenta de comprador

Una persona puede registrar una identidad de comprador con correo electrónico y contraseña. La cuenta permite usar el canal de compra y el registro por sí solo no concede acceso al panel de una tienda.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dado un correo sin registrar y una contraseña que cumple las condiciones de registro, cuando la persona envía el formulario de comprador, entonces se crea su cuenta. Si hace falta confirmar el correo antes de iniciar sesión, se le indica que lo confirme. _(origen: apps/web/features/iam/actions/signup.actions.ts)_
- Dado un correo inválido o que ya está registrado, cuando se intenta registrar una nueva cuenta con él, entonces el formulario indica el problema y no crea una cuenta adicional. _(origen: apps/web/features/iam/actions/signup.actions.ts)_
- Dado que el formulario de registro ofrece datos demográficos opcionales, cuando la persona se registra sin otorgar consentimiento, entonces puede completar el registro sin que se guarden esos datos. _(origen: apps/web/features/iam/actions/signup-client.actions.ts)_
