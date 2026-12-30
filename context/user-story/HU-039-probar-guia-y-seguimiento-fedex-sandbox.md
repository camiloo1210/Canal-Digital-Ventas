---
id: CDV-HU-039
title: 'Probar la creación y el seguimiento de una guía con FedEx Sandbox'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Logística y notificaciones']
language: es
related: [CDV-RF-018, CDV-RF-019, CDV-RF-020]
superseded_by:
sources:
  - path: context/limitation/limitations.md
    date: 2026-12-29
  - path: packages/core/src/features/shipment-creation/application/use-cases/create-shipment.use-case.test.ts
    commit: 299f147
  - path: packages/core/src/features/shipment-creation/application/use-cases/get-label-url.use-case.test.ts
    commit: 299f147
  - path: packages/core/src/features/shipment-creation/application/use-cases/retry-shipment.use-case.test.ts
    commit: 299f147
  - path: packages/core/src/features/shipment-tracking/application/use-cases/poll-tracking.use-case.test.ts
    commit: 8304bdd
---

# Probar la creación y el seguimiento de una guía con FedEx Sandbox

- **Como:** integrante autorizado del personal de tienda
- **Quiero:** probar la creación de una guía, el acceso a su etiqueta y la consulta del seguimiento en FedEx Sandbox
- **Para:** verificar la creación de guías, el acceso a etiquetas y el seguimiento con datos de prueba y sin generar un despacho real. _(origen: context/limitation/limitations.md)_
- **Prioridad:** importante

## Criterios de aceptación

- Dado un pedido en preparación con los datos requeridos y el entorno de prueba habilitado, cuando FedEx Sandbox crea el envío y la etiqueta se guarda, entonces puedo identificar la guía de prueba y descargar la etiqueta mediante un enlace temporal.
- Dado un fallo de creación que admite reintento y sin un envío ya creado por FedEx, cuando solicito reintentar, entonces la creación vuelve a quedar en cola.
- Dada una guía de prueba habilitada para seguimiento, cuando FedEx Sandbox devuelve observaciones para esa guía, entonces las observaciones de prueba quedan asociadas al pedido correspondiente.
