---
id: CDV-RF-047
title: 'Consultar estadísticas demográficas agregadas con controles de privacidad'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Identidad y acceso']
language: es
related: [CDV-RNF-001]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: apps/web/features/users/components/users-screen.tsx
    commit: fb6adbd
  - path: packages/core/src/features/iam/application/demographic-k-anonymity.test.ts
    commit: 53c9a1f
  - path: packages/core/src/features/iam/infrastructure/postgres/postgres-user-management-read.repositories.ts
    commit: ea5112a
---

# Consultar estadísticas demográficas agregadas con controles de privacidad

La persona propietaria puede consultar los recuentos demográficos de su tienda por rango de edad, género y provincia. El sistema muestra datos agrupados y aplica umbrales mínimos para cada grupo y para la muestra total de la tienda.

- **Prioridad:** importante
- **Estado:** implementado

## Criterios de aceptación

- Dada una persona propietaria que consulta las estadísticas de su tienda, cuando abre la sección de demografía, entonces ve recuentos agrupados de esa tienda, sin fichas individuales. Una persona que no es propietaria no puede abrir esa sección de gestión. _(origen: packages/core/src/features/iam/infrastructure/postgres/postgres-user-management-read.repositories.ts)_
- Dada una tienda con menos de 20 muestras, cuando se consultan las estadísticas, entonces se ocultan todos los grupos. A partir de 20 muestras, solo se muestran los grupos que cuentan con al menos 5 observaciones. _(origen: packages/core/src/features/iam/application/demographic-k-anonymity.test.ts)_
