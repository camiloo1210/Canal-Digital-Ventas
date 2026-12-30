---
id: CDV-ADR-001
title: 'Arquitectura base y stack tecnológico'
kind: adr
status: current
project: Canal Digital Ventas
stacks: []
topics: [general]
language: es
related: [CDV-SCOPE]
superseded_by:
sources:
  - document: 'Quill 0001, Arquitectura base y stack tecnológico (quill-md d6b9331)'
    date: 2026-12-02
  - path: AGENTS.md
    commit: 8422028
  - path: apps/worker/README.md
    commit: e92ef55
---

# Arquitectura base y stack tecnológico

## Contexto

Quill registra que el proyecto de Costa Azul partió con un equipo pequeño y necesitaba separar las reglas comerciales del framework. _(origen: documento: Quill 0001, Arquitectura base y stack tecnológico (quill-md d6b9331))_

## Decisión

Organizar el núcleo por módulos mediante arquitectura hexagonal y usar Next.js como adaptador web. PostgreSQL y Supabase sostienen la persistencia y la identidad. _(origen: AGENTS.md)_

## Alternativas

Quill no enumera alternativas evaluadas.

## Consecuencias

Los casos de uso se prueban de forma independiente del framework. La operación actual incluye workers Node.js separados de la entrega web. _(origen: apps/worker/README.md)_
