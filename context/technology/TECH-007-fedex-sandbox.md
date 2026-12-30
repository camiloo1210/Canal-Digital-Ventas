---
id: CDV-TECH-007
title: 'FedEx Sandbox'
kind: technology
status: current
project: Canal Digital Ventas
stacks: ['FedEx Sandbox']
topics: [general]
language: es
related: []
superseded_by:
sources:
  - path: apps/worker/src/shipment-creation-config.ts
    commit: 881ac1f
  - path: apps/worker/src/shipment-tracking-config.ts
    commit: 3235d8f
  - person: product-owner
    date: 2026-12-29
---

# FedEx Sandbox

- **Versión:** Servicio externo en entorno Sandbox, según confirmación del responsable del producto.

## Para qué se usa

Probar la creación de guías y la consulta de seguimiento desde el despliegue de la aplicación.

## Convenciones

- Controlar por separado la creación y el seguimiento con `SHIPMENT_CREATION_SANDBOX_ENABLED` y `TRACKING_SANDBOX_ENABLED`.
- Tratar las guías y las observaciones del Sandbox como datos de prueba.

## Qué evitar

- Usar una guía de Sandbox para un despacho real.
