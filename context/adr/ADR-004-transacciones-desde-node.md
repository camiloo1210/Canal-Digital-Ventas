---
id: CDV-ADR-004
title: 'Transacciones desde Node.js'
kind: adr
status: current
project: Canal Digital Ventas
stacks: []
topics: [general]
language: es
related: [CDV-RNF-002]
superseded_by:
sources:
  - path: AGENTS.md
    commit: 8422028
  - path: packages/core/src/features/shared/infrastructure/adapters/postgres-transaction-manager.adapter.ts
    commit: 8422028
---

# Transacciones desde Node.js

## Contexto

Las mutaciones que coordinan varios repositorios requieren una sola frontera de confirmación para evitar cambios parciales. _(origen: AGENTS.md)_

## Decisión

Coordinar esas operaciones en el caso de uso mediante `TransactionManagerPort.runInTransaction` y reutilizar la conexión transaccional en los repositorios. _(origen: AGENTS.md)_

## Alternativas

El contrato de arquitectura descarta RPC monolíticos para coordinar agregados completos. Reserva los RPC de seguridad para operaciones acotadas. _(origen: AGENTS.md)_

## Consecuencias

Las reglas permanecen en el núcleo TypeScript. Cada repositorio que participa en la operación debe usar el contexto transaccional recibido. _(origen: AGENTS.md)_
