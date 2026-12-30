---
id: CDV-HU-11
title: 'Pagar mi pedido en línea y confirmar el cobro'
kind: user-story
status: current
project: Canal Digital Ventas
stacks: []
topics: ['Pagos y reembolsos']
language: es
related: [CDV-RF-008, CDV-RF-010]
superseded_by:
sources:
  - document: 'Quill HU-11 (Jira CDV-11, quill-md d6b9331)'
    date: 2026-12-02
  - path: packages/core/src/features/payments/application/use-cases/start-payment-checkout.use-case.test.ts
    commit: 8422028
  - path: packages/core/src/features/orders/application/use-cases/cancel-order.use-case.test.ts
    commit: 2dcce9c
  - path: apps/web/features/orders/components/buyer-order-detail.tsx
    commit: f048c3c
---

# Pagar mi pedido en línea y confirmar el cobro

- **Como:** comprador
- **Quiero:** Pagar un pedido propio y comprobar si el cobro quedó registrado
- **Para:** completar la compra y saber si todavía tengo que pagar. _(origen: documento: Quill HU-11 (Jira CDV-11, quill-md d6b9331))_
- **Prioridad:** imprescindible

## Criterios de aceptación

- Dado un pedido propio pendiente de pago con una sesión de checkout disponible, cuando vuelvo a elegir Pagar en línea, entonces se abre esa sesión sin crear otra.
- Dado que completé el pago en la pasarela, cuando el sistema corrobora el cobro y vuelvo a consultar el pedido, entonces puedo comprobar que está pagado.
- Dado que el cobro ya se registró, cuando vuelvo a solicitar el pago, entonces el sistema indica que el pedido ya está pagado y no abre otra sesión.
