---
id: CDV-ADR-005
title: 'Publicación asíncrona mediante outbox'
kind: adr
status: current
project: Canal Digital Ventas
stacks: []
topics: [general]
language: es
related: [CDV-RNF-004]
superseded_by:
sources:
  - path: apps/worker/README.md
    commit: e92ef55
---

# Publicación asíncrona mediante outbox

## Contexto

Los cambios comerciales que disparan avisos u otros procesos deben conservar su evento al confirmarse la transacción, incluso si el servicio consumidor no está disponible. _(origen: apps/worker/README.md)_

## Decisión

Persistir el evento en el outbox con el cambio comercial y delegar su procesamiento a workers. Los relays publican los eventos de órdenes y pagos a RabbitMQ. El worker de catálogo consume sus eventos del outbox para sincronizarlos con Kivi. _(origen: apps/worker/README.md)_

## Alternativas

La documentación técnica describe el límite de publicación desde workers. Las fuentes revisadas no registran alternativas evaluadas.

## Consecuencias

Los workers pueden volver a reclamar eventos tras un fallo. Los consumidores deben tolerar reintentos con el mismo identificador de evento. _(origen: apps/worker/README.md)_
