---
id: CDV-RF-022
title: 'Consultar el estado de pedidos mediante el asistente de Kivi'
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
  - path: apps/web/app/api/kivi/order-lookup/route.ts
    commit: a8c3e86
  - path: packages/core/src/features/kivi/infrastructure/postgres-kivi-order-lookup-read.repository.ts
    commit: 0e401aa
---

# Consultar el estado de pedidos mediante el asistente de Kivi

El asistente de Kivi puede consultar los pedidos de la tienda conectada a través de la consulta que ofrece Canal Digital Ventas.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dada una consulta válida del asistente para una tienda conectada, con un teléfono verificado y un número de pedido opcional, cuando se solicita el estado, entonces la consulta devuelve solo pedidos de esa tienda que coinciden con el teléfono y, si se indicó, con el número. _(origen: packages/core/src/features/kivi/infrastructure/postgres-kivi-order-lookup-read.repository.ts)_
- Dada una consulta sin teléfono verificado, cuando se solicita un pedido para una tienda conectada, entonces la consulta solo devuelve el pedido si se proporcionó una referencia de pedido que cumple el requisito de no ser predecible y que coincide con esa tienda. _(origen: packages/core/src/features/kivi/infrastructure/postgres-kivi-order-lookup-read.repository.ts)_
- Dada una consulta cuya procedencia no se puede verificar, cuando llega al servicio, entonces se rechaza sin devolver información de pedidos. _(origen: apps/web/app/api/kivi/order-lookup/route.ts)_
