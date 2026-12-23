# App Combos | Bitácora integral de desarrollo

**Fecha de corte:** 23/12/2026 (Argentina)  
**Hito:** QR v1 validado desde un teléfono real  
**Estado:** MVP técnico del flujo de venta de combos y consulta de saldo validado; no equivale a despliegue productivo.

## 1. Resumen ejecutivo

Se construyó y validó un flujo de venta de combos de cerveza con QR individual por venta. El administrador puede emitir, visualizar, descargar, regenerar y revocar el QR. El cliente puede escanearlo con la cámara del teléfono y consultar, sin login administrativo, cuántas unidades compró, recibió y tiene pendientes.

**Prueba real confirmada:** Combo Premium: 12 compradas, 2 entregadas y 10 pendientes inicialmente; tras registrar 2 unidades adicionales, la consulta en el teléfono mostró **12 compradas, 4 entregadas y 8 pendientes**. Se comprobó la actualización al volver a consultar; no se ha implementado actualización push/WebSocket.

## 2. Alcance de negocio acordado

- El producto principal es **la venta de combos de cerveza y el control de consumos diferidos mediante QR**.
- Cada `ComboSale` puede tener su QR individual.
- Venta directa: `orderId = null`; no requiere mesa ni comanda.
- Venta por comanda: la venta está asociada a `CustomerOrder` y, opcionalmente, a `DiningTable`; el QR sigue perteneciendo a la **venta del combo**, no a la mesa.
- Una comanda puede incluir combos con QR y otros artículos normales (comidas, refrescos, etc.) sin QR.
- La primera versión pública es **solo lectura**; el personal registra las entregas por los flujos administrativos existentes.
- Queda pendiente definir si un combo mixto de varias marcas tiene cantidades fijas por producto o permite selección flexible al retirar.

## 3. Arquitectura técnica

### Backend

- NestJS + TypeORM + PostgreSQL.
- Capas: `domain`, `application`, `infrastructure`, `interface/http`.
- Migraciones TypeORM en `src/infrastructure/database/migrations`.
- `DataSource`: `src/infrastructure/database/data-source.ts`.
- Dominio utiliza carpeta `entities`; ORM se mantiene separado en infraestructura.
- Aislamiento multiempresa por `companyId` autenticado y FK compuesta para QR Access.

### Frontend

- Workspace Angular con aplicaciones independientes `admin` y `client`.
- Componentes standalone, SCSS, sintaxis `@if` y `@for`.
- Servicios y modelos de Admin centralizados en `projects/admin/src/app/core/services` y `core/models`.
- Guard administrativo devuelve `router.createUrlTree(['/login'])` cuando no hay autenticación.
- En callbacks asíncronos se mantiene `ChangeDetectorRef.markForCheck()`; se evitó `detectChanges()` por problemas previos de renderizado.

## 4. Backend: funcionalidades implementadas

### Ventas y entregas

| Endpoint | Función | Estado |
|---|---|---|
| `GET /api/v1/dashboard/summary` | KPIs operativos | Validado |
| `GET /api/v1/dashboard/active-qr-sales` | Ventas con consumos pendientes | Validado |
| `GET /api/v1/combo-sales` | Listado con filtros por estado, tipo y combo | Validado |
| `GET /api/v1/combo-sales/:id` | Detalle enriquecido | Validado |
| `GET /api/v1/combo-sales/:id/deliveries` | Historial de entregas | Validado |

Relaciones TypeORM existentes: `sale.combo`, `sale.order`, `order.table`. Los `LEFT JOIN` preservan ventas directas sin comanda.

El listado distingue `DIRECT` y `ORDER`, incluye `id` y calcula `pendingUnits`. El historial público/administrativo de entregas utiliza el campo real **`units`**, no `quantity`.

### QR Access

| Función | Estado |
|---|---|
| Generación de token aleatorio de 32 bytes (`base64url`) | Implementada y probada |
| Hash SHA-256 persistido, no token en claro | Verificado en PostgreSQL |
| Un acceso QR activo por venta | Restricción DB creada |
| Regeneración transaccional | Implementada y probada |
| Revocación manual | Implementada y probada |
| Consulta pública por token sin JWT administrativo | Implementada y probada |

Endpoints:

```http
POST   /api/v1/combo-sales/:id/qr-access
DELETE /api/v1/combo-sales/:id/qr-access
GET    /api/v1/public/qr/:token
```

Respuesta pública comprobada:

```json
{
  "comboName": "Combo Premium",
  "totalUnits": 12,
  "deliveredUnits": 2,
  "pendingUnits": 10,
  "status": "OPEN"
}
```

La consulta pública no expone `companyId`, UUID internos ni hash.

## 5. Migración PostgreSQL

**Migración aplicada:** `CreateQrAccess1797720514334`  
**Archivo:** `src/infrastructure/database/migrations/1797720514334-CreateQrAccess.ts`

La ejecución terminó con `Migration ... has been executed successfully` y `COMMIT`.

Se creó `qr_access` con:

- `id`, `company_id`, `combo_sale_id`, `token_hash`, `active`, `created_at`, `expires_at`, `revoked_at`.
- FK compuesta `(combo_sale_id, company_id)` a `combo_sales(id, company_id)`.
- Restricción única compuesta en `combo_sales`.
- Índices por empresa y venta.
- Índice único parcial para un QR activo por venta.
- Restricciones de formato de hash, expiración y revocación.

Comandos comprobados desde Git Bash UCRT64 en Windows:

```bash
node ./node_modules/typeorm/cli-ts-node-commonjs.js migration:show -d ./src/infrastructure/database/data-source.ts
node ./node_modules/typeorm/cli-ts-node-commonjs.js migration:run -d ./src/infrastructure/database/data-source.ts
```

TypeORM ejecuta únicamente las pendientes. No volver a crear la migración aplicada.

## 6. Archivos QR Access principales

```text
src/domain/qr-access/entities/qr-access.entity.ts
src/domain/qr-access/repositories/qr-access.repository.ts
src/infrastructure/persistence/postgres/entities/qr-access.orm-entity.ts
src/infrastructure/persistence/postgres/repositories/qr-access.postgres.repository.ts
src/infrastructure/security/services/generate-qr-token.service.ts
src/application/qr-access/use-cases/create-qr-access.use-case.ts
src/application/qr-access/use-cases/get-public-consumption.use-case.ts
src/application/qr-access/use-cases/revoke-qr-access.use-case.ts
src/interface/http/qr-access/qr-access.module.ts
src/interface/http/qr-access/qr-access.controller.ts
src/interface/http/qr-access/public-qr.controller.ts
```

`QrAccessModule` está registrado en NestJS; se reutiliza el repositorio de ventas ya disponible. `replaceActiveAccess()` bloquea la venta, revoca el QR anterior e inserta el nuevo en una transacción.

## 7. Angular Admin: funcionalidades completadas

- Login JWT, interceptor, guard y navegación protegida.
- Dashboard con indicadores reales.
- `/qr-sales`: listado con filtros `OPEN`/`CLOSED`, `DIRECT`/`ORDER`, KPIs, orden por pendientes y actualización manual.
- `/qr-sales/:id`: detalle del combo, tipo, estado, mesa/comanda cuando corresponda, compradas/entregadas/pendientes.
- Historial real de entregas.
- Generación visual de QR mediante biblioteca `qrcode`.
- Descarga del QR en PNG.
- Regeneración con confirmación y revocación desde la pantalla.
- Interfaz consistente con estilo Google Workspace.

Archivos relevantes:

```text
projects/admin/src/app/core/models/qr-access.model.ts
projects/admin/src/app/core/services/qr-sales.service.ts
projects/admin/src/app/features/qr-sales/pages/qr-sale-detail/qr-sale-detail.ts
projects/admin/src/app/features/qr-sales/pages/qr-sale-detail/qr-sale-detail.html
projects/admin/src/app/features/qr-sales/pages/qr-sale-detail/qr-sale-detail.scss
projects/admin/src/environments/environment.ts
```

**Límite funcional conocido:** el backend solo conserva el hash del token; después de recargar el Admin no se puede reconstruir el QR emitido. Debe descargarse al emitirlo; regenerarlo invalida el anterior. Pendiente endpoint administrativo para consultar solo el **estado** del acceso activo.

## 8. Angular Client: funcionalidades completadas

- Segunda aplicación `client` creada en el workspace, sin SSR/SSG.
- Servidor de desarrollo en puerto `4201`.
- Ruta pública `/q/:token`.
- `PublicQrService` consume `GET /api/v1/public/qr/:token` sin JWT administrativo.
- Pantalla móvil **Mis Cervezas**: nombre del combo, estado, compradas, entregadas y disponibles.
- Mensaje de acceso no disponible para token inválido, expirado o revocado.
- Estilos responsive, tarjetas y saldo destacado.

Archivos relevantes:

```text
projects/client/src/app/app.ts
projects/client/src/app/app.html
projects/client/src/app/app.routes.ts
projects/client/src/app/app.config.ts
projects/client/src/app/core/models/public-consumption.model.ts
projects/client/src/app/core/services/public-qr.service.ts
projects/client/src/app/features/qr/pages/qr-consumption/qr-consumption.ts
projects/client/src/app/features/qr/pages/qr-consumption/qr-consumption.html
projects/client/src/app/features/qr/pages/qr-consumption/qr-consumption.scss
projects/client/src/environments/environment.ts
```

## 9. Prueba física real desde teléfono (hito del 23/12/2026)

### Entorno local comprobado

- Equipo Windows conectado a Wi-Fi: `192.168.10.5` (IP local observada, puede cambiar).
- Angular Admin: `localhost:4200`.
- Angular Client: puerto `4201`, accesible desde la red al ejecutar:

```bash
ng serve client --host 0.0.0.0 --port 4201
```

- NestJS: puerto `3000`, confirmado escuchando en `0.0.0.0:3000`.
- Cliente configurado para consultar `http://192.168.10.5:3000/api/v1` durante la prueba local.
- Admin configurado para generar enlaces con base `http://192.168.10.5:4201/q`.
- CORS ajustado para permitir el origen del Client en la LAN.

### Resultado confirmado por el usuario

1. Se generó el QR visual en Admin.
2. Se escaneó con la cámara del teléfono.
3. Se abrió la aplicación pública **Mis Cervezas**.
4. La pantalla mostró Combo Premium, 12 compradas, 2 entregadas y **10 disponibles**.
5. Se registró otra entrega de 2 unidades en el backend.
6. Al consultar nuevamente desde el teléfono se visualizaron **12 compradas, 4 entregadas y 8 disponibles**.

**Conclusión:** flujo completo venta -> QR -> escaneo -> consulta -> entrega -> saldo actualizado **validado**. No implica actualización automática en segundo plano: se confirmó actualización al consultar/refrescar.

Venta de desarrollo usada: `624be74b-b685-4076-badd-a336f45ff295`.

## 10. Backlog inmediato QR y seguridad

| Prioridad | Tarea | Estado |
|---|---|---|
| P0 | Botón **Actualizar saldo** en Angular Client | Pendiente |
| P0 | Estado del QR activo en Admin tras recargar | Pendiente |
| P0 | Validar permisos reales de POST/DELETE y separación de rutas públicas | Pendiente de auditoría |
| P0 | Probar expiración, revocación, regeneración y concurrencia sistemáticamente | Parcial: revocación/regeneración ya probadas |
| P0 | HTTPS y dominio público, sin depender de IP LAN | Pendiente |
| P0 | Rate limiting y protección de tokens en logs, historial, analytics y cabeceras | Pendiente |
| P1 | Mejorar experiencia móvil y mensajes de estado | Pendiente |
| P1 | Interfaz administrativa de registro de entregas desde lectura QR | Pendiente |
| P1 | Decidir política de impresión/reimpresión y recuperación del QR | Pendiente |
| P2 | Actualización automática del saldo (polling/WebSocket) si el negocio la necesita | Pendiente |

**Precaución:** no desplegar el servidor de desarrollo Angular ni URLs HTTP locales como solución de producción. Los tokens QR son credenciales de posesión; no documentar tokens reales.

## 11. Backlog de Productos

**Estado:** pantalla mock terminada; catálogo y backend real pendientes.

- Definir `Product`: código, nombre, marca, variante, tipo de envase, volumen, activo, empresa.
- Definir variantes por presentación y códigos únicos por empresa.
- Vincular `ComboDetail` con productos y cantidades.
- Resolver combos de varias marcas: composición fija o elección flexible por entrega.
- CRUD de productos en NestJS y Angular Admin.
- Reportes por marca, presentación y producto.

Ejemplos ilustrativos: Zulia, Zulia Light, Polar Pilsen, Polar Ice, Corona, distintas botellas/latas y volúmenes. Confirmar catálogo real antes de persistir.

## 12. Backlog de Inventario

**Estado:** pantalla mock terminada; stock real no implementado.

- Depende del catálogo `Product` y composición de `Combo`.
- Definir unidad, caja/pack y conversiones.
- Definir stock por empresa y, si aplica, local/depósito.
- Entradas por compras, salidas, ajustes y auditoría.
- Existencia actual, mínimo, alertas y reportes.
- **Decisión pendiente clave:** reservar/descontar al vender vs descontar al entregar, ya que la venta permite consumo diferido.
- Entregas por producto cuando existan varias marcas en un combo.
- Evitar doble descuento de inventario al registrar ventas y entregas.

**Decisión vigente:** no implementar inventario real antes de modelar Productos + ComboDetail.

## 13. Backlog general UI y negocio

- Logo y nombre de empresa en encabezado.
- Usuario autenticado, rol y logout.
- Temas Google/Light, Dark y Corporate.
- Mesas y Comandas: pantallas administrativas completas.
- Evolución de la experiencia de cliente: consulta de historial y, más adelante, solicitud de consumo con controles de autorización.
- Pruebas de aceptación multiempresa y despliegue seguro.

## 14. Próximo sprint recomendado

1. Agregar **Actualizar saldo** al Client sin recargar toda la aplicación.
2. Crear consulta administrativa de estado del QR (sin exponer token).
3. Probar una entrega adicional y verificar saldo en Client.
4. Reforzar seguridad pública antes de exponer el sistema fuera de la LAN.
5. Definir modelo de Productos y composición de combos mixtos.
6. Solo después diseñar movimientos de Inventario.

### Criterios de aceptación próximos

- Actualizar saldo refleja nuevas entregas sin nuevo escaneo.
- Admin diferencia acceso QR activo, revocado, vencido o inexistente.
- Tokens revocados y antiguos no permiten consulta.
- No se filtran tokens en logs ni respuestas administrativas de listado.
- El flujo directo y por comanda mantiene el comportamiento actual.

---
**Punto exacto de reanudación:** Angular Client `QrConsumptionComponent`: agregar botón **Actualizar saldo**, invocar `PublicQrService.getConsumption(token)` y conservar `markForCheck()`; luego implementar estado del acceso QR en Angular Admin.
