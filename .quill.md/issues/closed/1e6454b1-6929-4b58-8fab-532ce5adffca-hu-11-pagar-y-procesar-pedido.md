---
id: 1e6454b1-6929-4b58-8fab-532ce5adffca
title: "HU-11: Pagar y Procesar Pedido"
author: AI Agent (MCP)
creation_date: "2026-07-29"
updated_date: "2026-12-02"
issue_type: user-story
status: done
labels:
  - ai-generated
  - jira-synced
relations:
  - type: parent
    id: 9d4e7f2a-4c3b-4a8e-9b1f-3e5d7c8a2b14
  - type: relates_to
    id: 969ea942-0560-448d-9fe0-10911755ff0e
  - type: relates_to
    id: cffa6a0e-d424-42b7-9439-26b9f2c17cc4
sprint_id: 969ea942-0560-448d-9fe0-10911755ff0e
estimate: 8
priority: Must
story_points: "8"
jira_key: CDV-11
jira_priority: High
integrity_hash: "sha256:3db76d2191b4b86d2639800c4f6b6d179d127a3f0e1d4832f09d8f51f38e46d1"
---

## User story
<!-- [SECTION_START: User story] -->
Como Sistema, Quiero pagar y procesar el pedido, Para registrar pagos vía Lemon Squeezy.

**Clave Jira:** `CDV-11` | **Sprint:** Sprint 4 | **Prioridad Jira:** High (Must) | **Estado Jira:** Listo | **Resuelta:** 2026-10-18
<!-- [SECTION_END: User story] -->

## Criterios de Aceptación
<!-- [SECTION_START: Criterios de Aceptación] -->
**Dado** que se paga la orden
**Cuando** el Webhook valida la firma HMAC
**Entonces** el estado cambia a CONFIRMED.
<!-- [SECTION_END: Criterios de Aceptación] -->
