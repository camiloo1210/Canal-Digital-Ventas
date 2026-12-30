---
id: CDV-HU-060
title: 'Guardar el origen de despacho para generar guías de prueba'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Tiendas y directorio']
language: es
related: [CDV-RF-053]
superseded_by:
sources:
  - path: context/limitation/limitations.md
    date: 2026-12-29
  - path: packages/core/src/features/tenants/application/use-cases/save-shipping-origin.use-case.test.ts
    commit: 32c0b62
  - path: packages/core/src/features/shipment-creation/application/use-cases/create-shipment.use-case.test.ts
    commit: 299f147
---

# Guardar el origen de despacho para generar guías de prueba

- **Como:** integrante del personal con permiso para gestionar mi tienda
- **Quiero:** guardar el contacto y la dirección de origen del despacho
- **Para:** ensayar la creación de guías con los datos de origen de mi tienda. _(origen: context/limitation/limitations.md)_
- **Prioridad:** importante

## Criterios de aceptación

- Dado que ya guardé un origen para mi tienda, cuando corrijo el contacto o la dirección con datos válidos, entonces la siguiente solicitud elegible de guía en FedEx Sandbox usa el origen actualizado.
- Dado que mi tienda todavía no tiene un origen guardado, cuando se intenta crear una guía de prueba, entonces la operación queda pendiente de atención y no se envía a FedEx Sandbox.
