---
id: CDV-HU-040
title: 'Revisar el estado de las entregas de avisos de Kivi'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Logística y notificaciones']
language: es
related: [CDV-RF-023]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: apps/web/features/kivi/components/kivi-deliveries-panel.tsx
    commit: 6d27015
  - path: packages/core/src/features/kivi/infrastructure/kivi-messaging-read.repository.ts
    commit: 14bc5cb
---

# Revisar el estado de las entregas de avisos de Kivi

- **Como:** propietario de una tienda conectada a Kivi
- **Quiero:** revisar los resultados de los avisos enviados desde mi tienda
- **Para:** identificar qué avisos requieren que revise la configuración del canal. _(origen: persona)_
- **Prioridad:** deseable

## Criterios de aceptación

- Dada una lista con avisos por WhatsApp y por el widget, cuando abro el historial, entonces puedo distinguir el canal y el resultado de cada registro. Si Meta aceptó el envío de WhatsApp, el panel muestra esa aceptación sin presentarla como confirmación de que el comprador leyó el aviso.
- Dado un aviso fallido o con estado desconocido, cuando reviso su registro, entonces el panel identifica el problema y ofrece acceso a la configuración del canal.
- Dado que el servicio no responde al actualizar el historial, cuando se muestra el resultado, entonces el panel indica que el historial no está disponible. Si el servicio responde sin entregas, muestra un historial vacío.
