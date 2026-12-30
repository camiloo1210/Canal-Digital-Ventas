---
id: CDV-HU-055
title: 'Dar de alta mi tienda y fijar su moneda base'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Tiendas y directorio']
language: es
related: [CDV-RF-048]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: apps/web/features/iam/actions/onboarding.actions.ts
    commit: 07aaec3
  - path: apps/web/features/iam/actions/signup.actions.ts
    commit: d913719
  - path: apps/web/features/iam/constants.ts
    commit: 287bab9
  - path: packages/core/src/features/iam/application/use-cases/onboard-tenant.use-case.test.ts
    commit: 8422028
---

# Dar de alta mi tienda y fijar su moneda base

- **Como:** persona que va a administrar su negocio
- **Quiero:** registrar mi tienda con una dirección pública y elegir la moneda base
- **Para:** publicar mi oferta en un canal propio con la moneda que usa mi negocio. _(origen: context/scope/scope.md)_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dada una cuenta habilitada para crear tiendas, cuando doy de alta mi tienda con los datos requeridos y elijo la moneda base, entonces la tienda queda activa en su dirección pública, con la moneda elegida y mi cuenta como propietaria.
- Dado un identificador de dirección pública que ya corresponde a otra tienda, cuando intento registrar mi negocio con ese identificador, entonces se rechaza el alta y puedo elegir otro.

Los flujos web de alta asignan USD. La elección de la moneda base en el formulario queda pendiente.
