---
id: 85ec2bcf-6220-4ffc-b64e-87346d3346be
title: "MOD-06: Administración del Catálogo y Precios"
author: AI Agent (MCP)
creation_date: "2026-07-29"
updated_date: "2026-10-21"
issue_type: module
status: done
assignee: camilo
labels:
  - ai-generated
relations:
  - type: parent
    id: e651f3ed-4102-4e1b-9a94-9f5a179dd2b1
start_date: "2026-09-21"
end_date: "2026-10-21"
duration: 30
integrity_hash: "sha256:842f36754e237b4e462a194fb11bddfa00d90cc1e7f414add8b04f549d55cd5a"
---

## Descripción del Módulo
<!-- [SECTION_START: Descripción del Módulo] -->
Actúa como el motor operativo y de control central del canal de mayoristas. Concentra sus operaciones en un único actor con privilegios elevados: el Administrador. Él es el encargado exclusivo de estructurar el inventario digital mediante el alta, edición y baja de productos, así como de organizar la jerarquía mediante categorías. Fija estratégicamente los precios al por mayor y controla manualmente la disponibilidad de stock y credenciales de comunicación. Actúa como un escudo automatizado que verifica criptográficamente el permiso ROLES_MANAGE antes de mutar la base de datos maestra.
<!-- [SECTION_END: Descripción del Módulo] -->

## Diagrama (Mermaid)
<!-- [SECTION_START: Diagrama (Mermaid)] -->
```mermaid
flowchart LR
    Admin([Administrador])
    
    CU1((Crear, Editar y Eliminar Productos))
    CU2((Configurar Precios al Por Mayor))
    CU3((Gestionar Categorías y Niveles de Stock))
    CU4((Configurar Canal de WhatsApp - Tokens))
    
    Admin --> CU1
    Admin --> CU2
    Admin --> CU3
    Admin --> CU4
```
<!-- [SECTION_END: Diagrama (Mermaid)] -->
