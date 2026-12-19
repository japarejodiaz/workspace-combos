# Bitácora de Desarrollo
## Actualización: 19/12/2026

### Hito alcanzado

Se completó la integración del módulo administrativo
de Ventas QR con NestJS.

El sistema permite consultar ventas, aplicar filtros,
visualizar detalles y consultar entregas registradas.

## Backend

### Endpoints implementados y validados

GET /api/v1/dashboard/summary

GET /api/v1/dashboard/active-qr-sales

GET /api/v1/combo-sales

GET /api/v1/combo-sales/{id}

GET /api/v1/combo-sales/{id}/deliveries

### Combo Sales

Funcionalidades:

- Consultar ventas de una empresa.
- Filtrar por OPEN y CLOSED.
- Filtrar por DIRECT y ORDER.
- Filtrar por comboId.
- Consultar una venta mediante UUID.
- Consultar su historial de entregas.
- Calcular unidades pendientes.
- Mantener aislamiento multiempresa.

### Arquitectura

Se mantiene:

- Domain
- Application
- Infrastructure
- Interface HTTP

Se utilizan relaciones TypeORM:

- ComboSale -> Combo
- ComboSale -> Order
- Order -> Table

Se agregó una proyección de lectura:

ComboSaleListItem

Y el DTO HTTP:

ComboSaleListResponseDto

### Seguridad

- Autenticación JWT.
- Roles y permisos.
- Consultas restringidas por companyId.
- Validación de identificadores.

## Frontend Angular 21

### Infraestructura

- Angular Workspace.
- Angular Material.
- Componentes standalone.
- SCSS.
- Routing.
- AuthGuard mediante UrlTree.
- AuthInterceptor.
- TokenService.

### Corrección importante

Se resolvió el problema de renderizado inicial
utilizando ChangeDetectorRef.markForCheck().

No utilizar detectChanges() como solución
al problema anterior.

### Dashboard

- Indicadores reales.
- Actividad operativa QR.
- Ventas directas y por mesa.

### Ventas QR v2

- Listado conectado a GET /combo-sales.
- Filtros por estado.
- Filtros por tipo.
- Ordenación por pendientes.
- Indicadores operativos.
- Actualización manual.
- Navegación al detalle.

### Detalle de venta QR

Ruta:

/qr-sales/:id

Funcionalidades:

- Identificador de venta.
- Combo y código.
- Tipo DIRECT u ORDER.
- Estado OPEN o CLOSED.
- Mesa y comanda cuando corresponda.
- Unidades compradas.
- Unidades entregadas.
- Unidades pendientes.

### Historial de entregas

Integrado con:

GET /combo-sales/{id}/deliveries

Modelo Angular:

DeliveryLog

Campos:

- id
- comboSaleId
- units
- createdAt

La interfaz muestra:

- Fecha.
- Hora.
- Cantidad entregada.

### Productos

Pantalla mock implementada.

Pendiente:

- Product.
- Brand.
- Presentación.
- Volumen.
- Composición de combos.

### Inventario

Pantalla mock implementada.

Pendiente:

- Entradas.
- Salidas.
- Ajustes.
- Stock.
- Alertas.

## Backlog UI

- Logo de empresa.
- Nombre de empresa.
- Usuario autenticado.
- Rol.
- Logout.
- Tema claro.
- Tema oscuro.
- Tema corporativo.

## Próximo Sprint

QR Token + Generación QR + Consulta pública.

Objetivos:

1. Generar token seguro por venta.
2. Asociarlo a ComboSale.
3. Crear URL pública.
4. Generar código QR.
5. Consultar consumo desde teléfono.
6. Permitir revocación del acceso.
7. Preparar aplicación Angular Client.

## Estado

Dashboard: COMPLETADO

Ventas QR v2: COMPLETADO

Detalle de venta: COMPLETADO

Historial de entregas: COMPLETADO

Productos: MOCK

Inventario: MOCK

QR Token: PENDIENTE

Generación QR: PENDIENTE

Cliente QR: PENDIENTE
