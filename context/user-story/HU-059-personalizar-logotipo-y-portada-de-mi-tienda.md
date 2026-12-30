---
id: CDV-HU-059
title: 'Personalizar el logotipo y la portada de mi tienda'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Tiendas y directorio']
language: es
related: [CDV-RF-052]
superseded_by:
sources:
  - path: context/architecture/ARCH-001-modules.md
    date: 2026-12-29
  - path: packages/core/src/features/tenants/application/use-cases/update-tenant-branding.use-case.test.ts
    commit: aa93b0c
  - path: apps/web/tests/store-directory.test.tsx
    commit: f96852b
  - path: apps/web/features/store-settings/actions/store-settings.actions.ts
    commit: 99db992
---

# Personalizar el logotipo y la portada de mi tienda

- **Como:** integrante del personal con permiso para gestionar mi tienda
- **Quiero:** reemplazar o retirar el logotipo y la portada desde la configuración
- **Para:** ayudar a los compradores a reconocer el negocio en el directorio. _(origen: context/architecture/ARCH-001-modules.md)_
- **Prioridad:** importante

## Criterios de aceptación

- Dada una tienda con logotipo y portada, cuando reemplazo el logotipo y conservo la portada, entonces se guarda el logotipo nuevo y sigue asociada la misma portada.
- Dada una tienda con una portada guardada, cuando elijo retirarla y guardo, entonces la tarjeta del directorio deja de mostrar esa portada.
- Dada una imagen que no cumple las condiciones de carga, cuando intento guardarla, entonces se indica el error y se mantiene la imagen anterior.
