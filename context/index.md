<!-- Generado por alpha. No lo edites a mano: se sobrescribe. -->

# Contexto de Canal Digital Ventas

## Frentes

| Frente                                                                                                                                          | Módulo               | Prioridad      | Estado    | Preguntas abiertas |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | -------------- | --------- | ------------------ |
| [CDV-RF-011](functional-requirement/RF-011-vencer-pagos-impagos.md) Vencer los intentos de pago impagos y liberar las existencias comprometidas | Pagos y reembolsos   | imprescindible | parcial   | No                 |
| [CDV-RF-048](functional-requirement/RF-048-dar-de-alta-una-tienda.md) Dar de alta una tienda con su propietario y moneda base                   | Tiendas y directorio | imprescindible | parcial   | No                 |
| [CDV-RNF-001](non-functional-requirement/RNF-001-aislamiento-entre-tiendas.md) Aislamiento entre tiendas                                        | —                    | imprescindible | pendiente | No                 |
| [CDV-RNF-002](non-functional-requirement/RNF-002-integridad-de-pedidos-e-inventario.md) Integridad de pedidos e inventario                      | —                    | imprescindible | pendiente | No                 |
| [CDV-RNF-003](non-functional-requirement/RNF-003-consistencia-de-pagos.md) Consistencia de pagos                                                | —                    | imprescindible | pendiente | No                 |
| [CDV-RNF-004](non-functional-requirement/RNF-004-continuidad-ante-fallos-de-proveedores.md) Continuidad ante fallos de proveedores              | —                    | importante     | pendiente | No                 |
| [CDV-RNF-005](non-functional-requirement/RNF-005-accesibilidad-de-flujos-principales.md) Accesibilidad de los flujos principales                | —                    | importante     | pendiente | No                 |

## Proyecto

| Documento                            | Título                               | Vigencia | Listo para Gakusha |
| ------------------------------------ | ------------------------------------ | -------- | ------------------ |
| [CDV-SCOPE](scope/scope.md)          | Alcance de Canal Digital Ventas      | current  | Sí                 |
| [CDV-LIM](limitation/limitations.md) | Limitaciones de Canal Digital Ventas | current  | Sí                 |

## Sistema

| Documento                                                                                   | Título                                  | Vigencia | Listo para Gakusha |
| ------------------------------------------------------------------------------------------- | --------------------------------------- | -------- | ------------------ |
| [CDV-RNF-001](non-functional-requirement/RNF-001-aislamiento-entre-tiendas.md)              | Aislamiento entre tiendas               | current  | Sí                 |
| [CDV-RNF-002](non-functional-requirement/RNF-002-integridad-de-pedidos-e-inventario.md)     | Integridad de pedidos e inventario      | current  | Sí                 |
| [CDV-RNF-003](non-functional-requirement/RNF-003-consistencia-de-pagos.md)                  | Consistencia de pagos                   | current  | Sí                 |
| [CDV-RNF-004](non-functional-requirement/RNF-004-continuidad-ante-fallos-de-proveedores.md) | Continuidad ante fallos de proveedores  | current  | Sí                 |
| [CDV-RNF-005](non-functional-requirement/RNF-005-accesibilidad-de-flujos-principales.md)    | Accesibilidad de los flujos principales | current  | Sí                 |
| [CDV-ARCH-001](architecture/ARCH-001-modules.md)                                            | Mapa de módulos de Canal Digital Ventas | current  | Sí                 |
| [CDV-TECH-001](technology/TECH-001-typescript.md)                                           | TypeScript                              | current  | Sí                 |
| [CDV-TECH-002](technology/TECH-002-nextjs-react.md)                                         | Next.js y React                         | current  | Sí                 |
| [CDV-TECH-003](technology/TECH-003-postgresql-supabase.md)                                  | PostgreSQL y Supabase                   | current  | Sí                 |
| [CDV-TECH-004](technology/TECH-004-rabbitmq.md)                                             | RabbitMQ                                | current  | Sí                 |
| [CDV-TECH-005](technology/TECH-005-lemon-squeezy.md)                                        | Lemon Squeezy                           | current  | Sí                 |
| [CDV-TECH-006](technology/TECH-006-kivi.md)                                                 | Kivi                                    | current  | Sí                 |
| [CDV-TECH-007](technology/TECH-007-fedex-sandbox.md)                                        | FedEx Sandbox                           | current  | Sí                 |
| [CDV-TECH-008](technology/TECH-008-gemini.md)                                               | Gemini                                  | current  | Sí                 |
| [CDV-ADR-001](adr/ADR-001-arquitectura-base.md)                                             | Arquitectura base y stack tecnológico   | current  | Sí                 |
| [CDV-ADR-002](adr/ADR-002-ramas-y-ci-cd.md)                                                 | Política de ramas y CI/CD               | current  | Sí                 |
| [CDV-ADR-003](adr/ADR-003-aislamiento-multitienda.md)                                       | Aislamiento de acceso entre tiendas     | current  | Sí                 |
| [CDV-ADR-004](adr/ADR-004-transacciones-desde-node.md)                                      | Transacciones desde Node.js             | current  | Sí                 |
| [CDV-ADR-005](adr/ADR-005-publicacion-mediante-outbox.md)                                   | Publicación asíncrona mediante outbox   | current  | Sí                 |

## Módulo

| Documento                                                                                   | Título                                                                         | Vigencia | Listo para Gakusha |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | -------- | ------------------ |
| [CDV-RF-001](functional-requirement/RF-001-editar-carrito-por-tienda.md)                    | Editar el carrito de cada tienda                                               | current  | Sí                 |
| [CDV-RF-002](functional-requirement/RF-002-generar-pedido-desde-checkout.md)                | Generar un pedido desde el checkout                                            | current  | Sí                 |
| [CDV-RF-003](functional-requirement/RF-003-aplicar-precio-comercial.md)                     | Aplicar el precio minorista o mayorista que corresponda                        | current  | Sí                 |
| [CDV-RF-004](functional-requirement/RF-004-consultar-compras-propias.md)                    | Consultar el historial y el detalle de compras propias                         | current  | Sí                 |
| [CDV-RF-005](functional-requirement/RF-005-cancelar-pedido-elegible.md)                     | Cancelar un pedido propio elegible y restituir existencias                     | current  | Sí                 |
| [CDV-RF-006](functional-requirement/RF-006-avanzar-estado-del-pedido.md)                    | Avanzar el estado del pedido desde el panel                                    | current  | Sí                 |
| [CDV-RF-007](functional-requirement/RF-007-recuperar-y-combinar-carrito.md)                 | Recuperar y combinar el carrito al iniciar sesión                              | current  | Sí                 |
| [CDV-RF-008](functional-requirement/RF-008-iniciar-o-recuperar-pago.md)                     | Iniciar o recuperar el pago en línea de un pedido propio                       | current  | Sí                 |
| [CDV-RF-009](functional-requirement/RF-009-registrar-notificaciones-de-la-pasarela.md)      | Registrar notificaciones válidas de la pasarela sin duplicar sus efectos       | current  | Sí                 |
| [CDV-RF-010](functional-requirement/RF-010-marcar-pedido-como-pagado.md)                    | Marcar el pedido como pagado cuando se corrobora el cobro                      | current  | Sí                 |
| [CDV-RF-011](functional-requirement/RF-011-vencer-pagos-impagos.md)                         | Vencer los intentos de pago impagos y liberar las existencias comprometidas    | current  | Sí                 |
| [CDV-RF-012](functional-requirement/RF-012-compensar-cobros-tardios.md)                     | Tramitar la devolución de un cobro recibido después del vencimiento            | current  | Sí                 |
| [CDV-RF-013](functional-requirement/RF-013-conciliar-reembolsos.md)                         | Conciliar reembolsos con la evidencia de la pasarela                           | current  | Sí                 |
| [CDV-RF-014](functional-requirement/RF-014-reflejar-reembolso-en-el-pedido.md)              | Reflejar el resultado de un reembolso parcial o total en el pedido             | current  | Sí                 |
| [CDV-RF-015](functional-requirement/RF-015-registrar-guia-manual.md)                        | Registrar manualmente la transportadora y la guía de un pedido                 | current  | Sí                 |
| [CDV-RF-016](functional-requirement/RF-016-consultar-envio-propio.md)                       | Consultar los datos de envío y el seguimiento de un pedido propio              | current  | Sí                 |
| [CDV-RF-017](functional-requirement/RF-017-enviar-avisos-por-correo.md)                     | Enviar avisos de pedido por correo                                             | current  | Sí                 |
| [CDV-RF-018](functional-requirement/RF-018-crear-guias-de-prueba.md)                        | Crear guías de prueba en FedEx Sandbox y recuperar sus etiquetas               | current  | Sí                 |
| [CDV-RF-019](functional-requirement/RF-019-reintentar-guia-de-prueba.md)                    | Reintentar la creación de una guía de prueba cuando el fallo lo permite        | current  | Sí                 |
| [CDV-RF-020](functional-requirement/RF-020-actualizar-seguimiento-fedex-sandbox.md)         | Actualizar el seguimiento de guías habilitadas mediante FedEx Sandbox          | current  | Sí                 |
| [CDV-RF-021](functional-requirement/RF-021-enviar-avisos-por-whatsapp.md)                   | Enviar avisos de pedido por WhatsApp mediante Kivi                             | current  | Sí                 |
| [CDV-RF-022](functional-requirement/RF-022-consultar-pedidos-mediante-kivi.md)              | Consultar el estado de pedidos mediante el asistente de Kivi                   | current  | Sí                 |
| [CDV-RF-023](functional-requirement/RF-023-revisar-historial-de-avisos-kivi.md)             | Revisar el historial de entrega de avisos de Kivi desde el panel               | current  | Sí                 |
| [CDV-RF-024](functional-requirement/RF-024-crear-y-editar-fichas-de-producto.md)            | Crear y editar las fichas de producto de cada tienda                           | current  | Sí                 |
| [CDV-RF-025](functional-requirement/RF-025-controlar-publicacion-y-archivo-de-productos.md) | Controlar la publicación y el archivo de productos                             | current  | Sí                 |
| [CDV-RF-026](functional-requirement/RF-026-administrar-categorias-del-catalogo.md)          | Administrar las categorías del catálogo                                        | current  | Sí                 |
| [CDV-RF-027](functional-requirement/RF-027-ajustar-existencias-de-un-producto.md)           | Ajustar las existencias de un producto                                         | current  | Sí                 |
| [CDV-RF-028](functional-requirement/RF-028-configurar-precios-minoristas-y-mayoristas.md)   | Configurar precios minoristas y reglas de precio mayorista                     | current  | Sí                 |
| [CDV-RF-029](functional-requirement/RF-029-consultar-catalogo-y-detalle.md)                 | Consultar el catálogo y el detalle de un producto                              | current  | Sí                 |
| [CDV-RF-030](functional-requirement/RF-030-consultar-disponibilidad-de-un-producto.md)      | Consultar la disponibilidad de un producto                                     | current  | Sí                 |
| [CDV-RF-031](functional-requirement/RF-031-gestionar-galeria-de-imagenes.md)                | Gestionar la galería de imágenes de un producto                                | current  | Sí                 |
| [CDV-RF-032](functional-requirement/RF-032-buscar-y-filtrar-productos.md)                   | Buscar productos por texto y filtrar por categoría                             | current  | Sí                 |
| [CDV-RF-033](functional-requirement/RF-033-identificar-prioridades-de-reposicion.md)        | Identificar prioridades de reposición desde el panel                           | current  | Sí                 |
| [CDV-RF-034](functional-requirement/RF-034-sincronizar-cambios-del-catalogo-con-kivi.md)    | Sincronizar cambios del catálogo con Kivi                                      | current  | Sí                 |
| [CDV-RF-035](functional-requirement/RF-035-registrar-cuenta-de-comprador.md)                | Registrar una cuenta de comprador                                              | current  | Sí                 |
| [CDV-RF-036](functional-requirement/RF-036-iniciar-y-cerrar-sesion.md)                      | Iniciar y cerrar sesión                                                        | current  | Sí                 |
| [CDV-RF-037](functional-requirement/RF-037-acceder-al-panel-de-una-tienda.md)               | Acceder al panel de una tienda según la membresía activa y sus permisos        | current  | Sí                 |
| [CDV-RF-038](functional-requirement/RF-038-invitar-e-incorporar-integrantes.md)             | Invitar e incorporar integrantes al equipo de una tienda                       | current  | Sí                 |
| [CDV-RF-039](functional-requirement/RF-039-definir-roles-y-permisos-de-tienda.md)           | Definir roles de tienda con permisos específicos                               | current  | Sí                 |
| [CDV-RF-040](functional-requirement/RF-040-asignar-roles-al-equipo.md)                      | Asignar roles al equipo de una tienda                                          | current  | Sí                 |
| [CDV-RF-041](functional-requirement/RF-041-activar-desactivar-y-desvincular-membresias.md)  | Activar, desactivar y desvincular membresías                                   | current  | Sí                 |
| [CDV-RF-042](functional-requirement/RF-042-activar-o-desactivar-modo-mayorista.md)          | Activar o desactivar el modo mayorista desde la cuenta del comprador           | current  | Sí                 |
| [CDV-RF-043](functional-requirement/RF-043-consultar-directorio-del-equipo.md)              | Consultar el directorio del equipo                                             | current  | Sí                 |
| [CDV-RF-044](functional-requirement/RF-044-administrar-cuentas-de-tienda-gestionadas.md)    | Administrar el nombre y la contraseña de cuentas de tienda gestionadas         | current  | Sí                 |
| [CDV-RF-045](functional-requirement/RF-045-editar-perfil-y-consentimiento.md)               | Editar el perfil propio y el consentimiento para datos demográficos            | current  | Sí                 |
| [CDV-RF-046](functional-requirement/RF-046-orientar-recuperacion-de-acceso.md)              | Orientar la recuperación de acceso según el tipo de cuenta                     | current  | Sí                 |
| [CDV-RF-047](functional-requirement/RF-047-consultar-estadisticas-demograficas.md)          | Consultar estadísticas demográficas agregadas con controles de privacidad      | current  | Sí                 |
| [CDV-RF-048](functional-requirement/RF-048-dar-de-alta-una-tienda.md)                       | Dar de alta una tienda con su propietario y moneda base                        | current  | Sí                 |
| [CDV-RF-049](functional-requirement/RF-049-actualizar-nombre-y-descripcion-de-la-tienda.md) | Actualizar el nombre y la descripción de la tienda                             | current  | Sí                 |
| [CDV-RF-050](functional-requirement/RF-050-gestionar-el-enlace-publico-de-la-tienda.md)     | Gestionar el enlace público de la tienda                                       | current  | Sí                 |
| [CDV-RF-051](functional-requirement/RF-051-buscar-tiendas-activas-en-el-directorio.md)      | Buscar tiendas activas en el directorio y abrir sus catálogos                  | current  | Sí                 |
| [CDV-RF-052](functional-requirement/RF-052-personalizar-logotipo-y-portada.md)              | Personalizar el logotipo y la portada de la tienda                             | current  | Sí                 |
| [CDV-RF-053](functional-requirement/RF-053-configurar-origen-de-despacho.md)                | Configurar el origen de despacho para generar guías de prueba en FedEx Sandbox | current  | Sí                 |
| [CDV-RF-054](functional-requirement/RF-054-consultar-indicadores-del-negocio.md)            | Consultar los indicadores del negocio                                          | current  | Sí                 |
| [CDV-RF-055](functional-requirement/RF-055-comparar-ventas-por-periodo.md)                  | Comparar las ventas por período                                                | current  | Sí                 |
| [CDV-RF-056](functional-requirement/RF-056-consultar-actividad-de-clientes.md)              | Consultar segmentos de actividad de clientes                                   | current  | Sí                 |
| [CDV-RF-057](functional-requirement/RF-057-consultar-rentabilidad-y-reembolsos.md)          | Consultar la rentabilidad estimada y los reembolsos                            | current  | Sí                 |
| [CDV-RF-058](functional-requirement/RF-058-evaluar-cobertura-y-reposicion.md)               | Evaluar la cobertura y la reposición en el reporte de inventario               | current  | Sí                 |
| [CDV-RF-059](functional-requirement/RF-059-identificar-productos-mas-vendidos.md)           | Identificar los productos más vendidos                                         | current  | Sí                 |
| [CDV-RF-060](functional-requirement/RF-060-consultar-flujo-de-pedidos.md)                   | Consultar el flujo y las demoras de los pedidos                                | current  | Sí                 |
| [CDV-RF-061](functional-requirement/RF-061-generar-recomendaciones-comerciales.md)          | Generar recomendaciones para la sección del reporte consultada                 | current  | Sí                 |

## Historia

| Documento                                                                           | Título                                                                  | Vigencia | Listo para Gakusha |
| ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | -------- | ------------------ |
| [CDV-HU-030](user-story/HU-030-comprar-al-precio-aplicable.md)                      | Comprar al precio que me corresponde                                    | current  | Sí                 |
| [CDV-HU-031](user-story/HU-031-consultar-mis-compras.md)                            | Consultar mis compras y el estado de un pedido                          | current  | Sí                 |
| [CDV-HU-032](user-story/HU-032-retomar-carrito-al-iniciar-sesion.md)                | Retomar mi carrito al iniciar sesión                                    | current  | Sí                 |
| [CDV-HU-033](user-story/HU-033-conocer-cancelacion-por-vencimiento.md)              | Saber que mi pedido se canceló al vencer el plazo de pago               | current  | Sí                 |
| [CDV-HU-034](user-story/HU-034-consultar-reembolso-del-pedido.md)                   | Consultar si el pago de mi pedido se reembolsó parcial o totalmente     | current  | Sí                 |
| [CDV-HU-035](user-story/HU-035-registrar-guia-real.md)                              | Registrar la guía real de un pedido                                     | current  | Sí                 |
| [CDV-HU-036](user-story/HU-036-consultar-guia-de-mi-pedido.md)                      | Consultar la guía y el seguimiento disponible de mi pedido              | current  | Sí                 |
| [CDV-HU-037](user-story/HU-037-recibir-avisos-de-mi-pedido-por-correo.md)           | Recibir avisos de mi pedido por correo                                  | current  | Sí                 |
| [CDV-HU-038](user-story/HU-038-recibir-avisos-de-mi-tienda-por-correo.md)           | Recibir avisos de pedidos de mi tienda por correo                       | current  | Sí                 |
| [CDV-HU-039](user-story/HU-039-probar-guia-y-seguimiento-fedex-sandbox.md)          | Probar la creación y el seguimiento de una guía con FedEx Sandbox       | current  | Sí                 |
| [CDV-HU-040](user-story/HU-040-revisar-entregas-de-avisos-kivi.md)                  | Revisar el estado de las entregas de avisos de Kivi                     | current  | Sí                 |
| [CDV-HU-041](user-story/HU-041-mantener-imagenes-de-un-producto.md)                 | Mantener las imágenes de un producto                                    | current  | Sí                 |
| [CDV-HU-042](user-story/HU-042-identificar-productos-que-necesitan-reposicion.md)   | Identificar qué productos necesitan reposición                          | current  | Sí                 |
| [CDV-HU-043](user-story/HU-043-mantener-catalogo-actualizado-en-kivi.md)            | Mantener actualizado en Kivi el catálogo de mi tienda                   | current  | Sí                 |
| [CDV-HU-044](user-story/HU-044-crear-mi-cuenta-para-comprar.md)                     | Crear mi cuenta para comprar                                            | current  | Sí                 |
| [CDV-HU-045](user-story/HU-045-iniciar-y-cerrar-mi-sesion.md)                       | Iniciar y cerrar mi sesión                                              | current  | Sí                 |
| [CDV-HU-046](user-story/HU-046-entrar-al-panel-del-negocio.md)                      | Entrar al panel del negocio en el que voy a trabajar                    | current  | Sí                 |
| [CDV-HU-047](user-story/HU-047-invitar-a-mi-equipo.md)                              | Invitar a una persona a mi equipo                                       | current  | Sí                 |
| [CDV-HU-048](user-story/HU-048-aceptar-mi-invitacion-a-una-tienda.md)               | Aceptar mi invitación y obtener acceso a la tienda                      | current  | Sí                 |
| [CDV-HU-049](user-story/HU-049-suspender-reactivar-o-retirar-acceso.md)             | Suspender, reactivar o retirar el acceso de un integrante               | current  | Sí                 |
| [CDV-HU-050](user-story/HU-050-activar-o-desactivar-mi-modo-mayorista.md)           | Activar o desactivar mi modo mayorista                                  | current  | Sí                 |
| [CDV-HU-051](user-story/HU-051-corregir-datos-de-una-cuenta-de-tienda.md)           | Corregir el nombre o restablecer la contraseña de una cuenta de tienda  | current  | Sí                 |
| [CDV-HU-052](user-story/HU-052-actualizar-mis-datos-y-consentimiento.md)            | Actualizar mis datos y mi consentimiento demográfico                    | current  | Sí                 |
| [CDV-HU-053](user-story/HU-053-encontrar-como-recuperar-mi-acceso.md)               | Encontrar cómo recuperar el acceso a mi cuenta                          | current  | Sí                 |
| [CDV-HU-054](user-story/HU-054-consultar-estadisticas-demograficas-de-mi-tienda.md) | Consultar estadísticas demográficas agrupadas de mi tienda              | current  | Sí                 |
| [CDV-HU-055](user-story/HU-055-dar-de-alta-mi-tienda.md)                            | Dar de alta mi tienda y fijar su moneda base                            | current  | Sí                 |
| [CDV-HU-056](user-story/HU-056-actualizar-nombre-y-descripcion-de-mi-tienda.md)     | Actualizar el nombre y la descripción de mi tienda                      | current  | Sí                 |
| [CDV-HU-057](user-story/HU-057-cambiar-y-compartir-el-enlace-de-mi-tienda.md)       | Cambiar y compartir el enlace público de mi tienda                      | current  | Sí                 |
| [CDV-HU-058](user-story/HU-058-encontrar-una-tienda-y-abrir-su-catalogo.md)         | Encontrar una tienda y abrir su catálogo                                | current  | Sí                 |
| [CDV-HU-059](user-story/HU-059-personalizar-logotipo-y-portada-de-mi-tienda.md)     | Personalizar el logotipo y la portada de mi tienda                      | current  | Sí                 |
| [CDV-HU-060](user-story/HU-060-guardar-origen-de-despacho.md)                       | Guardar el origen de despacho para generar guías de prueba              | current  | Sí                 |
| [CDV-HU-061](user-story/HU-061-consultar-actividad-de-clientes.md)                  | Revisar qué clientes necesitan seguimiento                              | current  | Sí                 |
| [CDV-HU-062](user-story/HU-062-consultar-rentabilidad-y-reembolsos.md)              | Revisar la rentabilidad estimada de mi tienda                           | current  | Sí                 |
| [CDV-HU-063](user-story/HU-063-evaluar-cobertura-y-reposicion.md)                   | Evaluar un escenario de reposición                                      | current  | Sí                 |
| [CDV-HU-064](user-story/HU-064-generar-recomendaciones-comerciales.md)              | Pedir recomendaciones para la sección del reporte que estoy consultando | current  | Sí                 |
| [CDV-HU-1](user-story/HU-1-mantener-fichas-y-retirar-productos.md)                  | Mantener las fichas y retirar productos del catálogo de mi tienda       | current  | Sí                 |
| [CDV-HU-10](user-story/HU-10-cancelar-mi-pedido.md)                                 | Cancelar un pedido propio elegible                                      | current  | Sí                 |
| [CDV-HU-11](user-story/HU-11-pagar-y-confirmar-cobro.md)                            | Pagar mi pedido en línea y confirmar el cobro                           | current  | Sí                 |
| [CDV-HU-12](user-story/HU-12-actualizar-estado-de-un-pedido.md)                     | Actualizar el estado de un pedido de mi tienda                          | current  | Sí                 |
| [CDV-HU-15](user-story/HU-15-recibir-avisos-de-mi-pedido-por-whatsapp.md)           | Recibir avisos del estado de mi pedido por WhatsApp                     | current  | Sí                 |
| [CDV-HU-16](user-story/HU-16-consultar-mi-pedido-con-kivi.md)                       | Consultar el estado de mi pedido con el asistente de Kivi               | current  | Sí                 |
| [CDV-HU-18](user-story/HU-18-asignar-un-rol-a-mi-equipo.md)                         | Asignar un rol a un integrante de mi equipo                             | current  | Sí                 |
| [CDV-HU-19](user-story/HU-19-definir-permisos-de-los-roles.md)                      | Definir qué puede hacer cada rol de mi tienda                           | current  | Sí                 |
| [CDV-HU-2](user-story/HU-2-organizar-categorias-y-existencias.md)                   | Organizar mis productos por categoría y mantener sus existencias        | current  | Sí                 |
| [CDV-HU-20](user-story/HU-20-consultar-el-directorio-de-mi-equipo.md)               | Consultar quién forma parte de mi equipo                                | current  | Sí                 |
| [CDV-HU-22](user-story/HU-22-consultar-indicadores-del-negocio.md)                  | Consultar los indicadores de mi tienda                                  | current  | Sí                 |
| [CDV-HU-23](user-story/HU-23-comparar-ventas-por-periodo.md)                        | Comparar las ventas entre períodos                                      | current  | Sí                 |
| [CDV-HU-24](user-story/HU-24-consultar-flujo-de-pedidos.md)                         | Detectar en qué etapas se demoran mis pedidos                           | current  | Sí                 |
| [CDV-HU-25](user-story/HU-25-identificar-productos-mas-vendidos.md)                 | Identificar los productos con mayor demanda                             | current  | Sí                 |
| [CDV-HU-3](user-story/HU-3-fijar-precios-y-condiciones-mayoristas.md)               | Fijar los precios minoristas y las condiciones de venta al por mayor    | current  | Sí                 |
| [CDV-HU-4](user-story/HU-4-explorar-catalogo-y-precio.md)                           | Explorar el catálogo y consultar la ficha y el precio de un producto    | current  | Sí                 |
| [CDV-HU-5](user-story/HU-5-comprobar-disponibilidad-antes-de-comprar.md)            | Comprobar la disponibilidad de un producto antes de comprarlo           | current  | Sí                 |
| [CDV-HU-6](user-story/HU-6-encontrar-un-producto-por-texto.md)                      | Encontrar un producto por texto                                         | current  | Sí                 |
| [CDV-HU-7](user-story/HU-7-explorar-productos-de-una-categoria.md)                  | Explorar los productos de una categoría                                 | current  | Sí                 |
| [CDV-HU-8](user-story/HU-8-ajustar-mi-carrito.md)                                   | Ajustar los productos y cantidades de mi carrito                        | current  | Sí                 |
| [CDV-HU-9](user-story/HU-9-confirmar-mi-pedido.md)                                  | Confirmar mi pedido desde el carrito                                    | current  | Sí                 |

## Qué falta

- `constraint`: no aplica (No hay restricciones externas vigentes, según confirmación del responsable del producto el 2026-12-29.)

## Preguntas abiertas

Nada pendiente.
