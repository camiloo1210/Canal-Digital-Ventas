---
id: CDV-RF-018
title: 'Crear guías de prueba en FedEx Sandbox y recuperar sus etiquetas'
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
  - path: apps/worker/src/shipment-creation-config.ts
    commit: 881ac1f
  - path: packages/core/src/features/shipment-creation/application/use-cases/create-shipment.use-case.test.ts
    commit: 299f147
  - path: packages/core/src/features/shipment-creation/application/use-cases/get-label-url.use-case.test.ts
    commit: 299f147
---

# Crear guías de prueba en FedEx Sandbox y recuperar sus etiquetas

Cuando la creación de guías de prueba está habilitada, el sistema puede crear un envío de prueba para un pedido en preparación. El personal autorizado puede descargar la etiqueta si quedó disponible.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dado un pedido en preparación con los datos de origen y paquete necesarios, sin guía registrada y con FedEx Sandbox configurado para la tienda, cuando se procesa la creación y FedEx Sandbox la acepta, entonces se guarda el número de guía de prueba. _(origen: packages/core/src/features/shipment-creation/application/use-cases/create-shipment.use-case.test.ts)_
- Dado un pedido cuya guía ya está registrada o al que le faltan los datos de origen o paquete requeridos, cuando se procesa la creación, entonces el sistema no solicita una guía adicional en FedEx Sandbox. _(origen: packages/core/src/features/shipment-creation/application/use-cases/create-shipment.use-case.test.ts)_
- Dada una etiqueta de prueba almacenada para el pedido, cuando una persona autorizada de la tienda la solicita, entonces recibe un enlace de descarga temporal. _(origen: packages/core/src/features/shipment-creation/application/use-cases/get-label-url.use-case.test.ts)_
