---
id: 1bc0279f-2f69-47ed-9fca-1355649bebfa
title: "HU-27: Pruebas End-to-End (E2E)"
author: AI Agent (MCP)
creation_date: "2026-07-29"
updated_date: "2026-12-02"
issue_type: user-story
status: in_progress
labels:
  - ai-generated
  - jira-synced
relations:
  - type: parent
    id: cb3e6de8-90eb-413c-925f-a722f89536ae
  - type: relates_to
    id: ad2865f9-cda3-47ad-95d9-5e34a5d4708e
sprint_id: ad2865f9-cda3-47ad-95d9-5e34a5d4708e
estimate: 8
priority: Must
story_points: "8"
jira_key: CDV-27
jira_priority: High
integrity_hash: "sha256:eb816d990b034aabf12a29927b72ceb0a2cb6ba0e4d8a4c38d0d9fb4397e9348"
---

## User story
<!-- [SECTION_START: User story] -->
Como Analista de QA, Quiero ejecutar pruebas End-to-End (E2E) simulando los flujos del comprador y administrador, Para validar la integración completa de los componentes en la UI.

**Clave Jira:** `CDV-27` | **Sprint:** Sprint 9 | **Prioridad Jira:** High (Must) | **Estado Jira:** En curso
<!-- [SECTION_END: User story] -->

## Criterios de Aceptación
<!-- [SECTION_START: Criterios de Aceptación] -->
**Dado** que el sistema está en el entorno de Staging
**Cuando** ejecuto los flujos de agregar al carrito y checkout
**Entonces** la transacción finaliza sin bloqueos en la interfaz.
<!-- [SECTION_END: Criterios de Aceptación] -->
