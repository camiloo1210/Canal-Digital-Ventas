---
id: CDV-ARCH-001
title: 'Mapa de módulos de Canal Digital Ventas'
kind: architecture
status: current
project: Canal Digital Ventas
stacks: []
topics: [general]
language: es
related: [CDV-SCOPE]
superseded_by:
sources:
  - person: product-owner
    date: 2026-12-29
---

# Mapa de módulos de Canal Digital Ventas

## Tiendas y directorio

- **Responsabilidad:** Configura el perfil y la presentación de cada tienda y facilita que el comprador la encuentre. _(origen: persona)_
- **Alcance que cubre:** Descubrimiento de tiendas y acceso a sus catálogos.
- **Depende de:** Identidad y acceso para administrar una tienda.

## Identidad y acceso

- **Responsabilidad:** Gestiona cuentas, equipos, membresías, permisos y elegibilidad para compras mayoristas. _(origen: persona)_
- **Alcance que cubre:** Operación por negocio con acceso basado en membresías y autorización del precio mayorista.
- **Depende de:** Tiendas y directorio para identificar el negocio al que se aplica el acceso.

## Catálogo e inventario

- **Responsabilidad:** Gestiona productos, categorías, existencias y reglas de precio por tienda. _(origen: persona)_
- **Alcance que cubre:** Catálogo comercial, disponibilidad y configuración de precios minoristas y mayoristas.
- **Depende de:** Tiendas y directorio para identificar el catálogo e Identidad y acceso para otorgar acceso al personal.

## Carrito y pedidos

- **Responsabilidad:** Prepara la compra, calcula el precio aplicable y gestiona el ciclo del pedido. _(origen: persona)_
- **Alcance que cubre:** Carrito, registro de pedidos y aplicación de precios por cantidad y elegibilidad.
- **Depende de:** Catálogo e inventario para consultar y comprometer existencias e Identidad y acceso para identificar al comprador y comprobar su elegibilidad.

## Pagos y reembolsos

- **Responsabilidad:** Gestiona el cobro en línea, la conciliación de eventos de pago y los reembolsos. _(origen: persona)_
- **Alcance que cubre:** Pagos en línea y su relación con el estado del pedido.
- **Depende de:** Carrito y pedidos para identificar el pedido y el importe que corresponde.

## Logística y notificaciones

- **Responsabilidad:** Gestiona guías, seguimiento y avisos comerciales por correo y WhatsApp. _(origen: persona)_
- **Alcance que cubre:** Posventa, seguimiento de envíos y notificaciones.
- **Depende de:** Carrito y pedidos para consultar los datos y eventos del pedido.

## Reportes comerciales

- **Responsabilidad:** Presenta indicadores, comparativas, segmentos y recomendaciones con IA. _(origen: persona)_
- **Alcance que cubre:** Reportes comerciales y recomendaciones basadas en la sección consultada.
- **Depende de:** Catálogo e inventario, Carrito y pedidos y Pagos y reembolsos como fuentes de datos comerciales. Identidad y acceso para delimitar los reportes al negocio.
