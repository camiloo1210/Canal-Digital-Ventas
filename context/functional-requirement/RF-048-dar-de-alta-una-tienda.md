---
id: CDV-RF-048
title: 'Dar de alta una tienda con su propietario y moneda base'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Tiendas y directorio']
language: es
related: [CDV-RNF-001]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: packages/core/src/features/iam/application/use-cases/onboard-tenant.use-case.ts
    commit: dd41c20
  - path: packages/core/src/features/iam/application/use-cases/onboard-tenant.use-case.test.ts
    commit: 8422028
  - path: apps/web/tests/onboarding.business-account.test.ts
    commit: 4831b5f
  - path: apps/web/features/iam/actions/onboarding.actions.ts
    commit: 07aaec3
  - path: apps/web/features/iam/actions/signup.actions.ts
    commit: d913719
  - path: apps/web/features/iam/constants.ts
    commit: 287bab9
---

# Dar de alta una tienda con su propietario y moneda base

Una persona con una cuenta habilitada para crear negocios puede dar de alta una tienda con nombre, dirección pública, correo de contacto y moneda base. Al completar el alta queda vinculada como propietaria.

- **Prioridad:** imprescindible
- **Estado:** parcial

El alta guarda la tienda y su propietario. Los formularios web asignan USD y queda pendiente que la persona pueda elegir la moneda base en el alta, según CDV-HU-055.

## Criterios de aceptación

- Dada una persona con una cuenta habilitada y datos válidos del negocio, cuando completa el alta, entonces se registra la tienda activa con la moneda base elegida y la persona queda asociada como propietaria. _(origen: packages/core/src/features/iam/application/use-cases/onboard-tenant.use-case.ts)_
- Dada una dirección pública que ya pertenece a otra tienda, cuando se intenta dar de alta el negocio con esa dirección, entonces se rechaza el alta y se conserva la tienda existente. _(origen: packages/core/src/features/iam/application/use-cases/onboard-tenant.use-case.test.ts)_
- Dada una cuenta gestionada por otro negocio que intenta dar de alta una tienda, cuando envía el formulario, entonces se rechaza el alta y no se crea el negocio. _(origen: apps/web/tests/onboarding.business-account.test.ts)_
