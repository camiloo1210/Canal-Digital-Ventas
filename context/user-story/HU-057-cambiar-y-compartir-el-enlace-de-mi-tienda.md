---
id: CDV-HU-057
title: 'Cambiar y compartir el enlace público de mi tienda'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Tiendas y directorio']
language: es
related: [CDV-RF-050]
superseded_by:
sources:
  - path: context/architecture/ARCH-001-modules.md
    date: 2026-12-29
  - path: apps/web/tests/store-settings.actions.test.ts
    commit: 99db992
  - path: apps/web/features/store-settings/components/public-store-link.tsx
    commit: 6132e0e
---

# Cambiar y compartir el enlace público de mi tienda

- **Como:** integrante del personal con permiso para gestionar mi tienda
- **Quiero:** cambiar el identificador de la dirección pública y copiar el enlace vigente
- **Para:** compartir con los compradores una dirección que los lleve al catálogo de mi tienda. _(origen: context/architecture/ARCH-001-modules.md)_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado un identificador nuevo y disponible, cuando guardo el cambio en la dirección pública, entonces el panel muestra el enlace nuevo y puedo copiarlo para compartirlo.
- Dado que el identificador que elegí ya pertenece a otra tienda, cuando intento guardarlo, entonces el panel indica el conflicto y mantiene el enlace anterior.
