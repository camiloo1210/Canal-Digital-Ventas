---
id: CDV-HU-054
title: 'Consultar estadísticas demográficas agrupadas de mi tienda'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Identidad y acceso']
language: es
related: [CDV-RF-047]
superseded_by:
sources:
  - path: context/architecture/ARCH-001-modules.md
    date: 2026-12-29
  - path: packages/core/src/features/iam/application/demographic-k-anonymity.test.ts
    commit: 53c9a1f
  - path: packages/core/src/features/iam/infrastructure/postgres/postgres-user-management-read.repositories.ts
    commit: ea5112a
---

# Consultar estadísticas demográficas agrupadas de mi tienda

- **Como:** propietario de una tienda
- **Quiero:** revisar los recuentos por rango de edad, género y provincia
- **Para:** conocer la composición general de mi audiencia a partir de datos agrupados. _(origen: context/architecture/ARCH-001-modules.md)_
- **Prioridad:** importante

## Criterios de aceptación

- Dado que mi tienda tiene 19 muestras, cuando abro la sección de estadísticas demográficas, entonces no se muestran los recuentos por grupo.
- Dado que mi tienda tiene al menos 20 muestras y una dimensión contiene un grupo de 4 observaciones y otro de 5, cuando consulto esa dimensión, entonces se oculta el grupo de 4 y se muestra el recuento del grupo de 5.
- Dado que soy propietario de más de una tienda, cuando consulto las estadísticas de una de ellas, entonces veo solo los recuentos agrupados de la tienda seleccionada.
