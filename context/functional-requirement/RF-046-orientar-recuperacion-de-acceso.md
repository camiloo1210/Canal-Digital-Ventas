---
id: CDV-RF-046
title: 'Orientar la recuperación de acceso según el tipo de cuenta'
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
  - path: apps/web/app/(auth)/forgot-password/page.tsx
    commit: d913719
  - path: apps/web/messages/es.json
    commit: 22c91a2
---

# Orientar la recuperación de acceso según el tipo de cuenta

La ayuda de recuperación explica a qué vía puede acudir la persona según cómo inició sesión o cómo se gestiona su cuenta.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dada una persona con una cuenta creada con Google, cuando consulta la ayuda de recuperación, entonces se le indica que puede volver al inicio de sesión y continuar con Google. _(origen: apps/web/messages/es.json)_
- Dada una persona que entra con un usuario de tienda, cuando consulta la ayuda, entonces se le indica que solicite el restablecimiento de la contraseña a la persona propietaria de su tienda. _(origen: apps/web/messages/es.json)_
- Dada una persona con una cuenta de correo y contraseña, cuando consulta la ayuda, entonces se le indica que contacte con soporte y se informa de que el restablecimiento automático por correo está deshabilitado. _(origen: apps/web/messages/es.json)_
