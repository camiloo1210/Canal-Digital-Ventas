---
id: CDV-HU-056
title: 'Actualizar el nombre y la descripción de mi tienda'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Tiendas y directorio']
language: es
related: [CDV-RF-049]
superseded_by:
sources:
  - path: context/architecture/ARCH-001-modules.md
    date: 2026-12-29
  - path: packages/core/src/features/tenants/application/use-cases/update-tenant-branding.use-case.test.ts
    commit: aa93b0c
  - path: apps/web/tests/store-settings.actions.test.ts
    commit: 99db992
---

# Actualizar el nombre y la descripción de mi tienda

- **Como:** integrante del personal con permiso para gestionar mi tienda
- **Quiero:** cambiar el nombre y la descripción visible de mi tienda
- **Para:** mantener actualizada la información que identifica al negocio para el comprador. _(origen: context/architecture/ARCH-001-modules.md)_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dada una tienda con un enlace y unas imágenes guardadas, cuando actualizo solo el nombre o la descripción, entonces se guardan los nuevos textos y se conservan el enlace y las imágenes.
- Dado que otra persona ya actualizó los datos de la tienda, cuando intento guardar desde una versión anterior, entonces se rechaza mi edición y se conserva la versión vigente.
