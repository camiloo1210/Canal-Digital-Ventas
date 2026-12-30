---
id: CDV-TECH-008
title: 'Gemini'
kind: technology
status: current
project: Canal Digital Ventas
stacks: ['Gemini']
topics: [general]
language: es
related: []
superseded_by:
sources:
  - path: packages/core/src/features/dashboard/infrastructure/gemini-business-advisor.adapter.ts
    commit: eb7359e
  - path: packages/core/src/features/dashboard/application/use-cases/generate-business-advice.use-case.ts
    commit: eb7359e
---

# Gemini

- **Versión:** API `v1beta` y modelo predeterminado `gemini-2.5-flash-lite` en el adaptador.

## Para qué se usa

Generar recomendaciones para la sección consultada de los reportes comerciales.

## Convenciones

- Preparar un resumen acotado al período, la moneda y la sección consultada. Anonimizar productos mediante referencias y mantener los nombres fuera de la entrada al proveedor.
- Validar la estructura devuelta y resolver las referencias de productos dentro de la aplicación.

## Qué evitar

- Enviar datos de contacto, identidades o números de pedido como contexto de la recomendación.
