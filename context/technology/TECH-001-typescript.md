---
id: CDV-TECH-001
title: 'TypeScript'
kind: technology
status: current
project: Canal Digital Ventas
stacks: ['TypeScript']
topics: [general]
language: es
related: []
superseded_by:
sources:
  - path: package.json
    commit: f5ee002
  - path: AGENTS.md
    commit: 8422028
---

# TypeScript

- **Versión:** 5.9.3, declarada como ^5.9.3 en el manifiesto raíz.

## Para qué se usa

Tipar las fronteras entre dominio, aplicación, infraestructura y adaptadores web.

## Convenciones

- Usar tipos de retorno explícitos, alias absolutos y datos serializables al cruzar la frontera hacia componentes cliente.
- Representar importes autoritativos como enteros en unidades menores.

## Qué evitar

- Tipos `any` e importes calculados con aritmética de punto flotante.
