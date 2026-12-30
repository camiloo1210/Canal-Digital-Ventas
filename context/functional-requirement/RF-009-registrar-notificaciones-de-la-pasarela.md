---
id: CDV-RF-009
title: 'Registrar notificaciones válidas de la pasarela sin duplicar sus efectos'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Pagos y reembolsos']
language: es
related: [CDV-RNF-003]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: packages/core/src/features/payments/application/use-cases/ingest-payment-webhook.use-case.test.ts
    commit: 3c612cc
---

# Registrar notificaciones válidas de la pasarela sin duplicar sus efectos

El sistema acepta las notificaciones de pago y reembolso que corresponden al canal configurado y las guarda para procesarlas de forma asíncrona.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dada una notificación de un tipo admitido con autenticidad y canal válidos, cuando la pasarela la envía, entonces el sistema guarda el evento antes de confirmar la recepción. _(origen: packages/core/src/features/payments/application/use-cases/ingest-payment-webhook.use-case.test.ts)_
- Dada una notificación con autenticidad inválida o perteneciente a otro canal, cuando la pasarela la envía, entonces el sistema la rechaza y no registra un evento para procesarla. _(origen: packages/core/src/features/payments/application/use-cases/ingest-payment-webhook.use-case.test.ts)_
- Dada una notificación válida que ya se registró, cuando la pasarela vuelve a entregar la misma notificación, entonces se conserva un solo evento para procesar. _(origen: packages/core/src/features/payments/application/use-cases/ingest-payment-webhook.use-case.test.ts)_
