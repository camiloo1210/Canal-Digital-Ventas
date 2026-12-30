---
id: CDV-HU-15
title: 'Recibir avisos del estado de mi pedido por WhatsApp'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Logística y notificaciones']
language: es
related: [CDV-RF-021]
superseded_by:
sources:
  - document: 'Quill HU-15 (Jira CDV-15, quill-md d6b9331)'
    date: 2026-12-02
  - path: packages/core/src/features/kivi/application/use-cases/deliver-kivi-order-notification.use-case.test.ts
    commit: 1f067b0
---

# Recibir avisos del estado de mi pedido por WhatsApp

- **Como:** comprador
- **Quiero:** recibir un aviso por WhatsApp cuando mi pedido cambie a un estado que genere una notificación
- **Para:** enterarme de que mi pedido avanzó aunque no tenga abierta la tienda. _(origen: documento: Quill HU-15 (Jira CDV-15, quill-md d6b9331))_
- **Prioridad:** importante

## Criterios de aceptación

- Dado que la tienda tiene habilitados los avisos por WhatsApp y Kivi puede identificar el destinatario, cuando mi pedido pasa a Enviado, entonces Canal Digital Ventas remite a Kivi el aviso de envío asociado a mi pedido.
- Dado que Kivi devuelve un fallo temporal al procesar el aviso, cuando se reintenta el envío, entonces se conserva la referencia del aviso original.
- Dado que solo se corrigen los datos de la guía sin un cambio de estado admitido, cuando se procesa esa actualización, entonces no se remite a Kivi un aviso de cambio de estado.
