---
id: CDV-RF-008
title: 'Iniciar o recuperar el pago en línea de un pedido propio'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Pagos y reembolsos']
language: es
related: [CDV-RNF-001]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: apps/web/features/payments/actions/start-payment.actions.ts
    commit: 8422028
  - path: packages/core/src/features/payments/application/use-cases/start-payment-checkout.use-case.test.ts
    commit: 8422028
---

# Iniciar o recuperar el pago en línea de un pedido propio

El comprador autenticado puede abrir el pago en línea de un pedido propio elegible o retomar la sesión de pago que ya se creó para él.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dado un comprador autenticado con un pedido propio elegible sin sesión de pago creada, cuando solicita pagar y la pasarela acepta la solicitud, entonces el sistema guarda la sesión y dirige al comprador a la pasarela. _(origen: apps/web/features/payments/actions/start-payment.actions.ts)_
- Dado un pedido con una sesión de pago reutilizable, cuando el comprador vuelve a solicitar el pago, entonces se abre la misma sesión sin crear otra en la pasarela. _(origen: packages/core/src/features/payments/application/use-cases/start-payment-checkout.use-case.test.ts)_
- Dado un pedido que ya se pagó o una solicitud de creación cuyo resultado es incierto, cuando el comprador solicita pagar de nuevo, entonces el sistema informa el estado correspondiente y no crea otra sesión por ese intento. _(origen: packages/core/src/features/payments/application/use-cases/start-payment-checkout.use-case.test.ts)_
