---
id: CDV-RNF-001
title: 'Aislamiento entre tiendas'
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

# Aislamiento entre tiendas

- **Cualidad:** Aislamiento de datos y operaciones
- **Prioridad:** imprescindible
- **Estado:** pendiente

## Medida

0 lecturas o escrituras no autorizadas en las pruebas entre 2 tiendas con cuentas que tienen distintos permisos. _(origen: persona)_

## Cómo se comprueba

Ejecutar lecturas y escrituras sobre datos propios y ajenos con cuentas de ambas tiendas. Verificar que las operaciones permitidas funcionan y que todo acceso sin permiso es rechazado. _(origen: persona)_
