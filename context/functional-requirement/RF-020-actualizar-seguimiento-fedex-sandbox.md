---
id: CDV-RF-020
title: 'Actualizar el seguimiento de guías habilitadas mediante FedEx Sandbox'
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
  - path: packages/core/src/features/shipment-tracking/application/use-cases/enable-tracking.use-case.test.ts
    commit: 8304bdd
  - path: packages/core/src/features/shipment-tracking/application/use-cases/poll-tracking.use-case.test.ts
    commit: 8304bdd
---

# Actualizar el seguimiento de guías habilitadas mediante FedEx Sandbox

El sistema consulta periódicamente las guías habilitadas en FedEx Sandbox y registra las observaciones de prueba que correspondan a la guía consultada.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dada una guía confirmada de la tienda y un entorno de pruebas habilitado, cuando el personal autorizado activa su seguimiento, entonces la guía queda habilitada para consultarse en FedEx Sandbox. Si el entorno está deshabilitado o faltan permisos, se rechaza la activación. _(origen: packages/core/src/features/shipment-tracking/application/use-cases/enable-tracking.use-case.test.ts)_
- Dada una guía habilitada que está pendiente de consulta, cuando FedEx Sandbox responde y la consulta sigue asociada a esa guía, entonces el sistema registra sus observaciones. Si cambió la asociación, descarta el resultado anterior. _(origen: packages/core/src/features/shipment-tracking/application/use-cases/poll-tracking.use-case.test.ts)_
- Dada una consulta que falla de forma recuperable, cuando se procesa el fallo, entonces el sistema programa un reintento conforme al plazo aplicable. _(origen: packages/core/src/features/shipment-tracking/application/use-cases/poll-tracking.use-case.test.ts)_
