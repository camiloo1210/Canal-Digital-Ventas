---
id: CDV-HU-063
title: 'Evaluar un escenario de reposición'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Reportes comerciales']
language: es
related: [CDV-RF-058]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: packages/core/src/features/dashboard/domain/business-intelligence.test.ts
    commit: 6cc3579
---

# Evaluar un escenario de reposición

- **Como:** integrante del personal de tienda con acceso a la información correspondiente
- **Quiero:** Evaluar un escenario de reposición
- **Para:** decidir qué existencias revisar primero y cuánto podría necesitar reponer. _(origen: context/scope/scope.md)_
- **Prioridad:** importante

## Criterios de aceptación

- Dado que un producto elegible se quedaría sin existencias antes de que llegue una reposición, cuando consulto el escenario, entonces puedo identificarlo entre las prioridades.
- Dado un producto archivado o con variantes sin datos de cobertura suficientes, cuando consulto el escenario, entonces no aparece una cantidad recomendada de compra para ese producto.
