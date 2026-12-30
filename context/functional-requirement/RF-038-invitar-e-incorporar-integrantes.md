---
id: CDV-RF-038
title: 'Invitar e incorporar integrantes al equipo de una tienda'
kind: functional-requirement
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Identidad y acceso']
language: es
related: [CDV-RNF-001]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: apps/web/features/users/actions/invitations.actions.ts
    commit: 4831b5f
  - path: apps/web/tests/users.actions.test.ts
    commit: 4831b5f
  - path: supabase/migrations/20261103070000_business_account_single_tenant.sql
    commit: 8595028
---

# Invitar e incorporar integrantes al equipo de una tienda

La persona propietaria puede emitir o revocar invitaciones de su tienda. La persona invitada puede incorporarse con una invitación válida, de acuerdo con la modalidad de cuenta definida para ella.

- **Prioridad:** imprescindible
- **Estado:** implementado

## Criterios de aceptación

- Dada una persona propietaria con un rol disponible en su tienda, cuando crea una invitación con una vigencia, un límite de usos y una modalidad de cuenta válidos, entonces recibe un enlace para incorporar integrantes a esa tienda. _(origen: apps/web/tests/users.actions.test.ts)_
- Dada una invitación válida, cuando la persona invitada completa la aceptación con una cuenta compatible con la modalidad de la invitación, entonces obtiene la membresía correspondiente a la tienda. _(origen: apps/web/tests/users.actions.test.ts)_
- Dada una invitación vencida, revocada o sin usos disponibles, cuando alguien intenta aceptarla, entonces no se incorpora al equipo con ese enlace. _(origen: supabase/migrations/20261103070000_business_account_single_tenant.sql)_
