---
id: bff46379-f217-4000-a583-66c71d519fd3
title: "HU-15: Enviar Notificación Automatizada"
author: AI Agent (MCP)
creation_date: "2026-07-29"
updated_date: "2026-10-26"
issue_type: user-story
status: done
assignee: camilo
labels:
  - ai-generated
  - jira-synced
relations:
  - type: parent
    id: 0815a777-53d4-4426-b843-8b81b666d0af
  - type: relates_to
    id: 73ce796f-a7ee-413c-8518-b8dbf09f2ef4
  - type: relates_to
    id: d6bf2136-7619-472e-abb0-b4b3d6d1aa5f
start_date: "2026-10-22"
end_date: "2026-10-26"
duration: 4
sprint_id: 73ce796f-a7ee-413c-8518-b8dbf09f2ef4
estimate: 5
priority: Should
story_points: "5"
jira_key: CDV-15
jira_priority: Medium
integrity_hash: "sha256:24eccb8bf8b3c1119d351e9e6670bf395f9126c2f347b3746a8fec319fe89deb"
---

## User story
<!-- [SECTION_START: User story] -->
Como Sistema, Quiero enviar notificación automatizada, Para avisar cambios de estado.

**Clave Jira:** `CDV-15` | **Sprint:** Sprint 5 | **Prioridad Jira:** Medium (Should) | **Estado Jira:** Listo | **Resuelta:** 2026-10-28
<!-- [SECTION_END: User story] -->

## Criterios de Aceptación
<!-- [SECTION_START: Criterios de Aceptación] -->
**Dado** que un pedido cambia a SHIPPED
**Cuando** salta el trigger
**Entonces** se despacha un POST a la API de Meta.
<!-- [SECTION_END: Criterios de Aceptación] -->
