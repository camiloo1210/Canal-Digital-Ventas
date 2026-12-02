---
id: 1cb96ae8-f8b9-4a20-891f-c80e75cc1ffd
title: "HU-16: Consultar Estado del Pedido"
author: AI Agent (MCP)
creation_date: "2026-07-29"
updated_date: "2026-10-30"
issue_type: user-story
status: done
assignee: camilo
labels:
  - ai-generated
  - jira-synced
relations:
  - type: parent
    id: 6c8f3a1d-7e2b-4d9c-8a5e-2f4b9c1d6e38
  - type: relates_to
    id: 808e9718-a771-462f-8f77-d2c729444f59
  - type: relates_to
    id: 4f35dc13-4655-427f-aff0-c363528d62b8
start_date: "2026-10-26"
end_date: "2026-10-30"
duration: 4
sprint_id: 808e9718-a771-462f-8f77-d2c729444f59
estimate: 3
priority: Could
story_points: "3"
jira_key: CDV-16
jira_priority: Low
integrity_hash: "sha256:ba7bbefa12ec54c499361527a8c7338ea25766774f473b85ba00dbfa7298a59c"
---

## User story
<!-- [SECTION_START: User story] -->
Como Comprador, Quiero consultar estado del pedido, Para saber cómo va mi orden vía bot.

**Clave Jira:** `CDV-16` | **Sprint:** Sprint 6 | **Prioridad Jira:** Low (Could) | **Estado Jira:** Listo | **Resuelta:** 2026-11-03
<!-- [SECTION_END: User story] -->

## Criterios de Aceptación
<!-- [SECTION_START: Criterios de Aceptación] -->
**Dado** que envío "!pedido"
**Cuando** el webhook lee el comando
**Entonces** responde con el estado de mi última compra.
<!-- [SECTION_END: Criterios de Aceptación] -->
