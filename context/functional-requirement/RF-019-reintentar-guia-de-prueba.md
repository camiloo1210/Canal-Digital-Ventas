---
id: CDV-RF-019
title: 'Reintentar la creación de una guía de prueba cuando el fallo lo permite'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Logística y notificaciones']
language: es
related: [CDV-LIM]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: packages/core/src/features/shipment-creation/application/use-cases/retry-shipment.use-case.test.ts
    commit: 299f147
---

# Reintentar la creación de una guía de prueba cuando el fallo lo permite

El personal autorizado puede volver a poner en cola una creación de guía de FedEx Sandbox en estado fallido o que requiere atención, siempre que la operación siga siendo elegible.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dado un pedido propio de la tienda con una creación fallida o que requiere atención y sin constancia de que FedEx ya creó el envío, cuando una persona autorizada solicita un reintento y la operación sigue siendo elegible, entonces el trabajo vuelve a la cola. _(origen: packages/core/src/features/shipment-creation/application/use-cases/retry-shipment.use-case.test.ts)_
- Dada una solicitud sin autorización, un trabajo completado o un envío que la transportadora ya creó, cuando se solicita el reintento, entonces se rechaza y no se vuelve a poner el trabajo en cola. _(origen: packages/core/src/features/shipment-creation/application/use-cases/retry-shipment.use-case.test.ts)_
