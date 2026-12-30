---
id: CDV-HU-053
title: 'Encontrar cómo recuperar el acceso a mi cuenta'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Identidad y acceso']
language: es
related: [CDV-RF-046]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: apps/web/app/(auth)/forgot-password/page.tsx
    commit: d913719
  - path: apps/web/messages/es.json
    commit: 22c91a2
---

# Encontrar cómo recuperar el acceso a mi cuenta

- **Como:** comprador o integrante del personal de tienda
- **Quiero:** encontrar la vía de recuperación que corresponde a mi cuenta
- **Para:** volver a mis compras o al panel de mi tienda. _(origen: context/scope/scope.md)_
- **Prioridad:** importante

## Criterios de aceptación

- Dado que entraba con Google y llego a la ayuda de recuperación, cuando identifico mi tipo de cuenta, entonces encuentro la indicación de volver al inicio de sesión y continuar con Google.
- Dado que perdí la contraseña de mi usuario de tienda, cuando consulto la ayuda, entonces encuentro la indicación de solicitar el restablecimiento a la persona propietaria del negocio.
- Dado que uso correo y contraseña en una cuenta personal y no puedo iniciar sesión, cuando consulto la ayuda, entonces encuentro la indicación de contactar a soporte porque el restablecimiento por correo está deshabilitado.
