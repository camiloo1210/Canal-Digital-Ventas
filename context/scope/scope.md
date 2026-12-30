---
id: CDV-SCOPE
title: 'Alcance de Canal Digital Ventas'
kind: scope
status: current
project: Canal Digital Ventas
stacks: []
topics: [general]
language: es
related: []
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
  - path: apps/web/app/(buyer)/page.tsx
    commit: f96852b
  - path: apps/web/app/(dashboard)/dashboard/layout.tsx
    commit: f55dd00
  - path: apps/web/features/checkout/actions/checkout.actions.ts
    commit: 8d6a3cd
  - path: packages/core/src/features/orders/application/use-cases/generate-commercial-order.use-case.ts
    commit: 8d6a3cd
  - path: apps/worker/README.md
    commit: e92ef55
  - path: packages/core/src/features/dashboard/application/use-cases/generate-business-advice.use-case.ts
    commit: eb7359e
---

# Alcance de Canal Digital Ventas

## Propósito

Ofrecer a los comercios un canal web para vender al por menor y al por mayor, y gestionar la operación comercial de cada tienda. Papelería Costa Azul es el caso inicial de la plataforma multitienda. _(origen: persona)_

## Usuarios

- Los compradores usan el directorio para encontrar tiendas y el canal de venta para hacer sus pedidos, con acceso a precios mayoristas según elegibilidad. _(origen: persona)_
- El personal de cada negocio accede a los paneles de las tiendas en las que tiene una membresía para gestionar su operación. _(origen: apps/web/app/(dashboard)/dashboard/layout.tsx)_

## Incluye

- Descubrimiento de tiendas y acceso a sus catálogos desde un directorio web. _(origen: apps/web/app/(buyer)/page.tsx)_
- Operación por negocio con acceso basado en membresías. _(origen: apps/web/app/(dashboard)/dashboard/layout.tsx)_
- Gestión del catálogo comercial, con productos, precios e inventario por tienda. _(origen: packages/core/src/features/orders/application/use-cases/generate-commercial-order.use-case.ts)_
- Carrito, registro de pedidos, pagos en línea y posventa, con gestión de guías, seguimiento y notificaciones. _(origen: apps/worker/README.md)_
- Precios minoristas y precios mayoristas sujetos a elegibilidad y cantidad mínima. _(origen: packages/core/src/features/orders/application/use-cases/generate-commercial-order.use-case.ts)_
- Reportes comerciales y recomendaciones de IA basadas en los datos de la sección consultada. _(origen: packages/core/src/features/dashboard/application/use-cases/generate-business-advice.use-case.ts)_

## No incluye

- Facturación en todas sus modalidades, incluida la emisión manual o electrónica de facturas y la integración con el SRI. _(origen: persona)_
- Aplicaciones móviles nativas para Android o iOS. _(origen: persona)_
- Gestión de compras a proveedores. _(origen: persona)_

## Cómo se sabrá que funciona

- Un comprador autenticado puede buscar una tienda en el directorio y llegar a su catálogo. _(origen: apps/web/app/(buyer)/page.tsx)_
- Al enviar un carrito válido se registra el pedido para la tienda seleccionada y se devuelve la confirmación. _(origen: apps/web/features/checkout/actions/checkout.actions.ts)_
- Al registrar un pedido, el motor aplica el precio mayorista cuando el comprador cumple la condición de acceso y alcanza la cantidad mínima configurada. En los demás casos usa el precio minorista. _(origen: packages/core/src/features/orders/application/use-cases/generate-commercial-order.use-case.ts)_
- El personal puede operar desde el panel con los negocios a los que pertenece. _(origen: apps/web/app/(dashboard)/dashboard/layout.tsx)_
