---
id: CDV-RF-012
title: 'Tramitar la devolución de un cobro recibido después del vencimiento'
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
  - path: supabase/migrations/20261016041424_payments_v41_retention_and_financial_fencing.sql
    commit: 8422028
  - path: packages/core/src/features/payments/application/use-cases/start-payment-compensation.use-case.test.ts
    commit: 3c612cc
  - path: packages/core/src/features/payments/application/use-cases/dispatch-refund.use-case.test.ts
    commit: 8422028
  - path: packages/core/src/features/orders/application/use-cases/cancel-order.use-case.test.ts
    commit: 2dcce9c
---

# Tramitar la devolución de un cobro recibido después del vencimiento

El sistema tramita la devolución del saldo pendiente de un cobro tardío que quedó sujeto a compensación. El cobro tardío no reactiva un pedido ya cancelado.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dado un cobro tardío con una obligación de compensación abierta y saldo por devolver, cuando se procesa esa obligación, entonces se registra una operación de devolución por el saldo pendiente. Al repetir el procesamiento no se crea otra operación para la misma obligación. _(origen: supabase/migrations/20261016041424_payments_v41_retention_and_financial_fencing.sql)_
- Dada una solicitud de devolución cuya respuesta de la pasarela es incierta, cuando termina el intento, entonces se registra el resultado como pendiente de aclarar y no se vuelve a enviar la misma solicitud automáticamente. _(origen: packages/core/src/features/payments/application/use-cases/dispatch-refund.use-case.test.ts)_
- Dado un pedido ya cancelado por vencimiento, cuando se procesa la compensación del cobro tardío, entonces el pedido permanece cancelado. _(origen: packages/core/src/features/orders/application/use-cases/cancel-order.use-case.test.ts)_
