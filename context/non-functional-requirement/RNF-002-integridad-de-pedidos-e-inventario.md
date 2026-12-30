---
id: CDV-RNF-002
title: 'Integridad de pedidos e inventario'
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

# Integridad de pedidos e inventario

- **Cualidad:** Atomicidad y consistencia del inventario
- **Prioridad:** imprescindible
- **Estado:** pendiente

## Medida

0 pedidos parciales y 0 cambios de stock ante un fallo anterior a la confirmación. Solo 1 compra puede adquirir la última unidad. _(origen: persona)_

## Cómo se comprueba

Forzar un fallo antes de confirmar la transacción y comparar los pedidos y el stock con el estado inicial. En otra prueba, enviar dos compras concurrentes por la última unidad y comprobar que solo una se confirma y que el stock termina en cero. _(origen: persona)_
