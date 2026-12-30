---
id: CDV-RNF-004
title: 'Continuidad ante fallos de proveedores'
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

# Continuidad ante fallos de proveedores

- **Cualidad:** Continuidad del registro de pedidos
- **Prioridad:** importante
- **Estado:** pendiente

## Medida

Por cada pedido válido se conserva 1 pedido registrado y su notificación queda disponible para reintento si SMTP o Kivi falla durante la entrega. _(origen: persona)_

## Cómo se comprueba

Simular por separado un fallo de SMTP y uno de Kivi. Verificar en cada caso que el pedido está registrado y que la notificación fallida conserva un estado que permite reintentar su entrega. _(origen: persona)_
