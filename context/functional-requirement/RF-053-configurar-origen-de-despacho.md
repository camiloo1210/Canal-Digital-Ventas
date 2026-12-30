---
id: CDV-RF-053
title: 'Configurar el origen de despacho para generar guías de prueba en FedEx Sandbox'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: ['FedEx Sandbox']
topics: ['Tiendas y directorio']
language: es
related: [CDV-RNF-001, CDV-LIM]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: packages/core/src/features/tenants/application/use-cases/save-shipping-origin.use-case.test.ts
    commit: 32c0b62
  - path: packages/core/src/features/shipment-creation/application/use-cases/create-shipment.use-case.test.ts
    commit: 299f147
---

# Configurar el origen de despacho para generar guías de prueba en FedEx Sandbox

El personal con permiso para gestionar la tienda puede guardar el contacto y la dirección de origen que se usarán al solicitar guías de prueba en FedEx Sandbox.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dados un nombre de contacto, un teléfono y una dirección válidos, cuando el personal autorizado guarda el origen de despacho, entonces los datos quedan asociados a esa tienda. Si faltan datos válidos o permisos, se rechaza el cambio y se conserva la configuración vigente. _(origen: packages/core/src/features/tenants/application/use-cases/save-shipping-origin.use-case.test.ts)_
- Dado un pedido elegible para una guía de prueba y una tienda con un origen válido, cuando se procesa la creación en FedEx Sandbox, entonces la solicitud usa el origen configurado de esa tienda. _(origen: packages/core/src/features/shipment-creation/application/use-cases/create-shipment.use-case.test.ts)_
- Dada una tienda sin origen de despacho configurado, cuando se procesa una solicitud de guía de prueba, entonces la operación queda marcada como pendiente de atención y no se envía la solicitud a FedEx Sandbox. _(origen: packages/core/src/features/shipment-creation/application/use-cases/create-shipment.use-case.test.ts)_
