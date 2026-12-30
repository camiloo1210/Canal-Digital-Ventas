---
id: CDV-ADR-002
title: 'Política de ramas y CI/CD'
kind: adr
status: current
project: Canal Digital Ventas
stacks: []
topics: [general]
language: es
related: []
superseded_by:
sources:
  - document: 'Quill 0002, Política de ramas y CI/CD (quill-md d6b9331)'
    date: 2026-12-02
  - path: .github/workflows/ci.yml
    date: 2026-12-29
  - person: product-owner
    date: 2026-12-29
---

# Política de ramas y CI/CD

## Contexto

Quill buscaba reducir el riesgo de errores manuales al promover código de un sistema que maneja pagos y datos de compradores. _(origen: documento: Quill 0002, Política de ramas y CI/CD (quill-md d6b9331))_

La ejecución automática se suspendió temporalmente por el tiempo que tardaba el pipeline. _(origen: persona)_

## Decisión

El ADR original definió ramas `main`, `develop`, `feature/*` y `hotfix/*`, con validaciones obligatorias en GitHub Actions antes de integrar. _(origen: documento: Quill 0002, Política de ramas y CI/CD (quill-md d6b9331))_

Se reactiva la ejecución automática del CI en pushes y pull requests, y se conserva la opción de ejecutarlo manualmente. _(origen: persona)_

## Alternativas

Quill no enumera alternativas evaluadas.

## Consecuencias

El workflow principal ejecuta lint, comprobación de tipos y cobertura en un job, y pruebas de integración con Supabase local en otro. Una ejecución nueva cancela la anterior del mismo workflow y referencia. _(origen: .github/workflows/ci.yml)_
