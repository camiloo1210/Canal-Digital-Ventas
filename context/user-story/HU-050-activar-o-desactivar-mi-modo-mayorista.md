---
id: CDV-HU-050
title: 'Activar o desactivar mi modo mayorista'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Identidad y acceso']
language: es
related: [CDV-RF-042]
superseded_by:
sources:
  - path: context/scope/scope.md
    date: 2026-12-29
  - path: apps/web/features/users/actions/wholesale.actions.ts
    commit: 35073c3
  - path: packages/core/src/__tests__/b2b-wholesale-authorization.integration.test.ts
    commit: b3f4c06
---

# Activar o desactivar mi modo mayorista

- **Como:** comprador
- **Quiero:** elegir desde mi cuenta si activo el modo mayorista
- **Para:** consultar las condiciones mayoristas cuando planeo hacer una compra por volumen. _(origen: context/scope/scope.md)_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado que mi cuenta obtiene acceso mayorista a través de este modo, cuando lo activo y abro un producto con una regla mayorista, entonces puedo consultar el precio especial y su cantidad mínima en el catálogo y en el detalle.
- Dado que el modo es mi única fuente de acceso mayorista, cuando lo desactivo, entonces las reglas mayoristas dejan de mostrarse en el catálogo y en el detalle.
