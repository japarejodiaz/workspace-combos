# App Combos | Bitácora de estado y backlog

**Fecha de corte:** 22/12/2026 (Argentina)  
**Proyectos:** `app-backend-combos` (NestJS, TypeORM, PostgreSQL) y Angular Admin  
**Objetivo:** recuperar el estado de desarrollo y continuar sin repetir cambios ya probados.

## 1. Visión de negocio confirmada

El producto permite **vender combos de cerveza y controlar sus consumos mediante un QR individual por venta**.

- Venta directa: `ComboSale.orderId = null`, QR propio.
- Venta asociada a comanda: `ComboSale.orderId` apunta a `CustomerOrder`, QR propio de la venta, no de la mesa.
- Una mesa/comanda puede contener combos con QR y productos ordinarios sin QR.
- Hamburguesas, papas, refrescos y otros artículos normales no requieren QR por defecto.
- El QR representa el derecho a consumir las unidades de **una venta de combo**, no una comanda completa.
- Primera versión pública: consultar saldo; no registrar entregas desde el cliente.
- Pendiente de decidir para combos mixtos: cantidades fijas por marca o selección flexible de cerveza al entregar.

## 2. Backend implementado y validado

### Ventas y entregas

- `ComboSale`, `Combo`, `CustomerOrder`, `DiningTable` y `DeliveryLog` ya soportan los flujos probados.
- `GET /api/v1/dashboard/summary`.
- `GET /api/v1/dashboard/active-qr-sales`.
- `GET /api/v1/combo-sales` con filtros por `status`, `saleType`, `comboId` y aislamiento por empresa.
- `GET /api/v1/combo-sales/:id` con combo, tipo, mesa/comanda opcionales y unidades.
- `GET /api/v1/combo-sales/:id/deliveries` con historial.
- Relaciones TypeORM: `sale.combo`, `sale.order`, `order.table`.

### QR Access

**Completado y probado por el usuario:**

- Migración `CreateQrAccess1797720514334` aplicada con TypeORM; `COMMIT` confirmado.
- Tabla `qr_access`, FK compuesta `(combo_sale_id, company_id)` hacia `combo_sales`, índices y restricciones.
- `QrAccess` de dominio y `QrAccessOrmEntity`.
- `QrAccessRepository` y `PostgresQrAccessRepository`.
- `GenerateQrTokenService`: 32 bytes aleatorios en `base64url`, SHA-256 almacenado como hash.
- `CreateQrAccessUseCase` y regeneración transaccional (`replaceActiveAccess`).
- `GetPublicConsumptionUseCase` y controlador público.
- `POST /api/v1/combo-sales/:id/qr-access`: emisión administrativa.
- `GET /api/v1/public/qr/:token`: consulta sin JWT administrativo.
- `DELETE /api/v1/combo-sales/:id/qr-access`: revocación manual **implementada y probada**, según confirmación del usuario.
- Regeneración y revocación **probadas**, según confirmación del usuario.
- Persistencia de accesos verificada directamente en PostgreSQL.

**Respuesta pública validada:**

```json
{
  "comboName": "Combo Premium",
  "totalUnits": 12,
  "deliveredUnits": 2,
  "pendingUnits": 10,
  "status": "OPEN"
}
```

**Venta utilizada en desarrollo:** `624be74b-b685-4076-badd-a336f45ff295`.

**Seguridad a revisar antes de producción:** roles efectivos en POST/DELETE, concurrencia entre revocación y regeneración, rate limiting, HTTPS, ocultación de tokens en logs, cabeceras de no-caché y pruebas de expiración. No incluir tokens reales en la documentación.

### Archivos QR Access principales

```text
src/infrastructure/database/migrations/1797720514334-CreateQrAccess.ts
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

## 3. Frontend Angular Admin

**Implementado:**

- Login con `username`, JWT, `TokenService`, interceptor y guard con `router.createUrlTree(['/login'])`.
- Corrección del render inicial con `ChangeDetectorRef.markForCheck()`; evitar `detectChanges()` como arreglo improvisado.
- Dashboard con KPIs reales y actividad QR.
- `/qr-sales`: ventas abiertas/cerradas, directas/por comanda, filtros, indicadores, ordenación, actualización manual y badges.
- `/qr-sales/:id`: detalle de venta, unidades y datos de mesa/comanda si aplica.
- Historial real de entregas: modelo Angular `DeliveryLog` con `id`, `comboSaleId`, **`units`** y `createdAt`.
- Productos e Inventario: pantallas **mock**, sin backend real.
- Estética Google Workspace, componentes standalone y SCSS; control flow `@if`/`@for`.

**Convención acordada:** servicios y modelos compartidos en `projects/admin/src/app/core/services` y `core/models`; pantallas en `features`.

## 4. Punto exacto de reanudación: QR visual en Angular Admin

**No repetir** migración, repositorios, emisión, consulta pública, DELETE ni pruebas de revocación/regeneración ya realizadas.

### Próxima implementación, archivo por archivo

1. Crear `projects/admin/src/app/core/models/qr-access.model.ts` con respuesta de emisión (`qrAccessId`, `comboSaleId`, `token`, `createdAt`, `expiresAt`).
2. En `projects/admin/src/app/core/services/qr-sales.service.ts`, agregar:
   - `generateQrAccess(saleId)` -> `POST /api/v1/combo-sales/:id/qr-access`.
   - `revokeQrAccess(saleId)` -> `DELETE /api/v1/combo-sales/:id/qr-access`.
3. En `features/qr-sales/pages/qr-sale-detail/qr-sale-detail.ts`, añadir estado de QR y acciones de generar/regenerar/revocar, manteniendo `markForCheck()`.
4. Elegir una biblioteca de QR mantenida y generar la **imagen del enlace público** desde Angular; no codificar solo el UUID ni el token sin URL.
5. Agregar botones para mostrar y descargar PNG, confirmación de regeneración/revocación y mensajes de error.
6. Validar en navegador y escanear desde un teléfono con una URL accesible desde la red; `localhost` del PC no sirve como URL pública desde otro dispositivo.

**Restricción crítica:** el backend solo conserva el hash. El token original solo está disponible al emitirlo. Si se pierde, regenerar invalida el anterior. No almacenar el token en logs ni persistirlo innecesariamente en `localStorage`.

## 5. Backlog de Productos

**Estado:** mock visual implementado. Dominio y persistencia reales pendientes.

### Necesidad de negocio

Registrar cada cerveza por marca, variante, envase y volumen. Ejemplos ilustrativos:

- Zulia tradicional, Zulia Light, cerveza negra.
- Polar Pilsen, Polar Ice, Corona.
- Botella o lata; 222 ml, 333 ml, 355 ml, 473 ml, 500 ml según catálogo real.

### Modelo futuro propuesto

- `Product`: `id`, `companyId`, `code`, `name`, `brand`, `containerType`, `volumeMl`, `active`, timestamps.
- `ComboDetail`: `comboId`, `productId`, `quantity`.
- Considerar códigos únicos por empresa y variantes de producto por presentación.

### Historias pendientes

- P1: confirmar catálogo y reglas de composición de combos mixtos.
- P1: definir entidades y migraciones TypeORM de productos/composición sin alterar los contratos existentes.
- P2: CRUD Products y catálogo Angular real.
- P2: composición de combos por producto y cantidades.
- P2: reportes de ventas y entregas por marca/presentación.

## 6. Backlog de Inventario

**Estado:** mock visual implementado. Sin movimientos ni stock reales.

### Dependencias

Inventario requiere primero `Product` y composición de `Combo`.

### Historias pendientes

- P2: definir unidades de stock (unidad, caja, pack) y conversiones.
- P2: definir stock por empresa y, si aplica, sucursal/depósito.
- P2: entradas por compra, salidas, ajustes y auditoría.
- P2: stock actual, mínimo, alertas y reportes.
- P2: determinar cuándo descontar inventario: **al vender** vs **al entregar**. No asumir que ambos eventos son equivalentes; los combos permiten consumo diferido.
- P2: registrar entregas por producto cuando un combo contenga distintas marcas.
- P3: proyecciones de compra, rotación y conciliación.

**Decisión vigente:** no construir Inventory real antes de Products + ComboDetail.

## 7. Otros pendientes de producto y UX

- Header multiempresa: logo y nombre de empresa a la izquierda.
- Usuario autenticado, rol, menú y logout a la derecha.
- Temas Light/Google, Dark y Corporate por empresa.
- Angular Client web responsive, ruta `/q/:token`.
- Consulta pública de saldo desde teléfono, estados de token revocado/vencido y experiencia móvil.
- Evaluar solicitudes de entrega desde cliente en sprint posterior, con autorización adicional.

## 8. Prioridades al retomar

| Prioridad | Trabajo | Estado |
|---|---|---|
| P0 | QR visual y descarga desde Angular Admin | Siguiente |
| P0 | Confirmaciones de regenerar/revocar y manejo de token | Pendiente |
| P0 | Pruebas de seguridad restantes antes de exposición pública | Pendiente |
| P1 | Angular Client responsive y consulta pública | Pendiente |
| P1 | Definición del modelo Products/ComboDetail | Pendiente |
| P2 | CRUD Products real | Pendiente |
| P2 | Diseño de movimientos de Inventory | Pendiente |
| P2 | Header corporativo, logout y themes | Pendiente |

## 9. Comandos TypeORM verificados

Desde la raíz de `app-backend-combos` en Git Bash UCRT64:

```bash
node ./node_modules/typeorm/cli-ts-node-commonjs.js migration:show -d ./src/infrastructure/database/data-source.ts
node ./node_modules/typeorm/cli-ts-node-commonjs.js migration:run -d ./src/infrastructure/database/data-source.ts
```

TypeORM ejecuta únicamente las migraciones pendientes. `CreateQrAccess1797720514334` **ya fue aplicada**.

## 10. Criterios para cerrar el próximo sprint

- Generar QR desde el detalle de una venta sin cambiar el backend existente.
- El QR contiene una URL pública válida y se puede descargar.
- Escanear desde móvil abre la consulta pública y muestra saldo correcto.
- Regenerar invalida el QR anterior; revocar impide la consulta.
- Ningún token aparece en logs, listados o repositorio Git.
- Ventas directas y por comanda siguen funcionando sin regresiones.

---
**Punto de reanudación:** comenzar por `core/models/qr-access.model.ts` y los dos métodos nuevos en `core/services/qr-sales.service.ts`.
