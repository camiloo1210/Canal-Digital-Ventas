---
id: CDV-RF-013
title: 'Conciliar reembolsos con la evidencia de la pasarela'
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
  - path: packages/core/src/features/payments/application/use-cases/reconcile-refund.use-case.test.ts
    commit: 8422028
  - path: supabase/migrations/20261016035054_payments_v41_refund_evidence_reconciliation.sql
    commit: 8422028
---

# Conciliar reembolsos con la evidencia de la pasarela

El sistema contrasta los reembolsos con la evidencia obtenida de la pasarela y actualiza el importe devuelto cuando la evidencia confirma el resultado. Si el resultado sigue siendo incierto, conserva la operación pendiente de aclarar.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dada una devolución pendiente y evidencia verificable que confirma un nuevo importe reembolsado para el pago correspondiente, cuando se concilia la operación, entonces se registra el importe corroborado hasta el máximo cobrado. Si se vuelve a procesar el mismo importe acumulado, no se contabiliza otra devolución. _(origen: supabase/migrations/20261016035054_payments_v41_refund_evidence_reconciliation.sql)_
- Dada una operación ambigua o una consulta cuya evidencia no se pudo guardar, cuando se ejecuta la conciliación, entonces el sistema mantiene la operación sin confirmar. La recopilación de evidencia no cierra por sí sola una operación ambigua. _(origen: packages/core/src/features/payments/application/use-cases/reconcile-refund.use-case.test.ts)_
