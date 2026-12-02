---
id: a33dca18-e42a-4c95-8468-4fb0fab09170
title: "HU-28: Escaneos de Seguridad"
author: AI Agent (MCP)
creation_date: "2026-07-29"
updated_date: "2026-12-02"
issue_type: user-story
status: ready
assignee: camily
labels:
  - ai-generated
  - jira-synced
relations:
  - type: parent
    id: cb3e6de8-90eb-413c-925f-a722f89536ae
  - type: relates_to
    id: 78096126-aded-4762-a4f1-3adc6f4763a1
start_date: "2026-11-24"
end_date: "2026-11-28"
duration: 4
sprint_id: 78096126-aded-4762-a4f1-3adc6f4763a1
estimate: 5
priority: Should
story_points: "5"
jira_key: CDV-28
jira_priority: Medium
integrity_hash: "sha256:5c0d510700ea2e266a7e1347d5afbc3cfc46c30eb3ea2bbb4634905410429738"
---

## User story
<!-- [SECTION_START: User story] -->
Como DevSecOps, Quiero someter el código a escaneos de seguridad estáticos (SAST) y dinámicos (DAST), Para identificar y mitigar vulnerabilidades antes del paso a producción.

**Clave Jira:** `CDV-28` | **Sprint:** Sprint 10 | **Prioridad Jira:** Medium (Should) | **Estado Jira:** Por hacer
<!-- [SECTION_END: User story] -->

## Criterios de Aceptación
<!-- [SECTION_START: Criterios de Aceptación] -->
**Dado** que se realiza un Merge Request en GitLab
**Cuando** corre el pipeline de seguridad estático
**Entonces** se reportan 0 vulnerabilidades conocidas de severidad Alta o Crítica.
<!-- [SECTION_END: Criterios de Aceptación] -->
