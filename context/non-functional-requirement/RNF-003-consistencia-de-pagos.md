---
id: CDV-RNF-003
title: 'Consistencia de pagos'
kind: non-functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: [general]
language: es
related: []
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
---

# Consistencia de pagos

- **Cualidad:** Idempotencia de pagos y reembolsos
- **Prioridad:** imprescindible
- **Estado:** pendiente

## Medida

1 efecto comercial por evento válido de pago o reembolso ante 3 entregas del mismo evento, incluidas entregas concurrentes. _(origen: persona)_

## Cómo se comprueba

Repetir la prueba para un pago y un reembolso. Entregar tres veces el mismo evento, con entregas concurrentes, y comprobar que se aplica una sola vez al estado comercial correspondiente. _(origen: persona)_
