---
id: c26fdfec-18db-4294-ba1e-cbf403557540
title: "HU-10: Cancelar Pedido"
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
    id: cf450a16-dfd6-4b5c-bbc5-ee3e0d247053
  - type: relates_to
    id: ffba52b9-fb70-4c04-b274-a0f34f41361f
  - type: relates_to
    id: b38b42c1-8959-46dc-94fc-24522b847167
sprint_id: ffba52b9-fb70-4c04-b274-a0f34f41361f
estimate: 2
priority: Must
story_points: "2"
jira_key: CDV-10
jira_priority: High
integrity_hash: "sha256:8135dad6ac4aafcb6e2db7bde8e64c6522dfd37a64d0eb8b387185e4c2dd245c"
---

## User story
<!-- [SECTION_START: User story] -->
Como Comprador, Quiero cancelar mi pedido, Para anular compras no deseadas.

**Clave Jira:** `CDV-10` | **Sprint:** Sprint 3 | **Prioridad Jira:** High (Must) | **Estado Jira:** Listo | **Resuelta:** 2026-10-16
<!-- [SECTION_END: User story] -->

## Criterios de Aceptación
<!-- [SECTION_START: Criterios de Aceptación] -->
**Dado** que el estado es PENDING
**Cuando** presiono cancelar
**Entonces** el registro muta a CANCELLED y libera stock.
<!-- [SECTION_END: Criterios de Aceptación] -->
