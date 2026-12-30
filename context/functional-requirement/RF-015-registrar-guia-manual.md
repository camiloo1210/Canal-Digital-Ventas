---
id: CDV-RF-015
title: 'Registrar manualmente la transportadora y la guía de un pedido'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Logística y notificaciones']
language: es
related: [CDV-RNF-001]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: packages/core/src/features/orders/application/use-cases/register-manual-shipment.use-case.test.ts
    commit: 7300285
---

# Registrar manualmente la transportadora y la guía de un pedido

El personal autorizado puede guardar o corregir la transportadora y el número de guía emitido para un pedido elegible de su tienda.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dado un pedido de la tienda en estado pagado, en preparación, enviado o entregado, cuando una persona autorizada guarda una transportadora y un número de guía válidos, entonces los datos quedan asociados al pedido. _(origen: packages/core/src/features/orders/application/use-cases/register-manual-shipment.use-case.test.ts)_
- Dada una solicitud sin permiso, con datos inválidos o con una versión desactualizada de la guía, cuando se intenta registrar el cambio, entonces se rechaza y se conservan los datos guardados. _(origen: packages/core/src/features/orders/application/use-cases/register-manual-shipment.use-case.test.ts)_
