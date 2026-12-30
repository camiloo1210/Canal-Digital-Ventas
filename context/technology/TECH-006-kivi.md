---
id: CDV-TECH-006
title: 'Kivi'
kind: technology
status: current
project: Canal Digital Ventas
stacks: ['Kivi']
topics: [general]
language: es
related: []
superseded_by:
sources:
  - path: apps/worker/README.md
    commit: e92ef55
---

# Kivi

- **Versión:** Servicio externo. La versión del servicio se gestiona en el despliegue.

## Para qué se usa

Sincronizar cambios del catálogo y enviar avisos comerciales por WhatsApp.

## Convenciones

- El worker de sincronización consume eventos de productos desde el outbox. El worker de notificaciones recibe eventos de órdenes y distribuye las entregas configuradas.
- Mantener separadas las rutas de eventos de producto y las de notificaciones de pedido.
