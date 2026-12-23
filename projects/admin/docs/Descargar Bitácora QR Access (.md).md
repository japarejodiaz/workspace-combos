# App Backend Combos | Bitácora del sprint QR Access

**Fecha de actualización:** 22/12/2026 (Argentina)  
**Proyecto:** `app-backend-combos`  
**Stack:** NestJS, TypeORM, PostgreSQL, Angular Admin  
**Estado:** Emisión y consulta pública verificadas; revocación manual y regeneración aún requieren pruebas.

## 1. Objetivo

Emitir un acceso QR seguro por venta de combo para que un cliente consulte desde el navegador móvil las unidades compradas, entregadas y pendientes, sin JWT administrativo. La primera versión es **solo lectura**.

## 2. Funcionalidad existente antes del sprint

- `ComboSale` con ventas directas y asociadas a comanda.
- `DeliveryLog` con historial de entregas.
- `GET /api/v1/combo-sales` con filtros por estado, tipo y combo.
- `GET /api/v1/combo-sales/:id` con detalle enriquecido.
- `GET /api/v1/combo-sales/:id/deliveries`.
- Angular Admin con login JWT, Dashboard, Ventas QR v2, detalle e historial de entregas.
- Products e Inventory solo como mocks.

## 3. Reglas de negocio

- Máximo **un acceso QR activo por venta**.
- `companyId` debe coincidir con el de `ComboSale`.
- Token aleatorio de 32 bytes (`randomBytes(32)`, `base64url`).
- Solo almacenar SHA-256 hexadecimal del token, no el token original.
- La regeneración invalida el token anterior y debe ser transaccional.
- La revocación no elimina el historial.
- La expiración es opcional; `expiresAt = null` significa sin vencimiento configurado.
- Una venta cerrada puede seguir siendo consultable si el acceso está vigente.
- El acceso público solo permite lectura y expone datos mínimos.
- El token original se entrega durante la emisión; no se puede reconstruir desde el hash.
- Antes de producción: HTTPS, limitación de peticiones, ocultación de tokens en logs, cabeceras sin caché y revisión de permisos.

## 4. Migración PostgreSQL completada

**Nombre:** `CreateQrAccess1797720514334`  
**Ruta:** `src/infrastructure/database/migrations/1797720514334-CreateQrAccess.ts`

Resultado observado:

```text
13 migrations are already loaded in the database.
14 migrations were found in the source code.
1 migrations are new migrations must be executed.
Migration CreateQrAccess1797720514334 has been executed successfully.
query: COMMIT
```

Creado:

- Tabla `qr_access`: `id`, `company_id`, `combo_sale_id`, `token_hash`, `active`, `created_at`, `expires_at`, `revoked_at`.
- Restricción única compuesta `uq_combo_sales_id_company`.
- FK compuesta `fk_qr_access_sale_company` hacia `combo_sales(id, company_id)`.
- Índices `idx_qr_access_company`, `idx_qr_access_combo_sale`.
- Índice parcial único `uq_qr_access_active_sale` (`combo_sale_id` cuando `active = true`).
- Restricciones de formato de hash, expiración y revocación.

Comandos **validados** en Windows Git Bash UCRT64:

```bash
# Mostrar ejecutadas y pendientes
node ./node_modules/typeorm/cli-ts-node-commonjs.js migration:show -d ./src/infrastructure/database/data-source.ts

# Ejecutar solo las pendientes
node ./node_modules/typeorm/cli-ts-node-commonjs.js migration:run -d ./src/infrastructure/database/data-source.ts
```

No recrear la migración aplicada ni borrar la tabla `migrations`.

## 5. Archivos implementados

### Domain

```text
src/domain/qr-access/entities/qr-access.entity.ts
src/domain/qr-access/repositories/qr-access.repository.ts
```

`QrAccess` representa el acceso y dispone de `isValid()` y `revoke()`.

### Infrastructure

```text
src/infrastructure/persistence/postgres/entities/qr-access.orm-entity.ts
src/infrastructure/persistence/postgres/repositories/qr-access.postgres.repository.ts
src/infrastructure/security/services/generate-qr-token.service.ts
```

`PostgresQrAccessRepository` implementa:

- `create()`.
- `findByTokenHash()`.
- `findActiveByComboSaleId()`.
- `revoke()`.
- `replaceActiveAccess()` transaccional: bloquea `ComboSale`, revoca el anterior e inserta el nuevo.

`GenerateQrTokenService` genera token y SHA-256 mediante `node:crypto`.

### Application

```text
src/application/qr-access/use-cases/create-qr-access.use-case.ts
src/application/qr-access/use-cases/get-public-consumption.use-case.ts
```

`CreateQrAccessUseCase` emite y devuelve el token solo al crear el acceso. `GetPublicConsumptionUseCase` valida formato, hash, vigencia y pertenencia de la venta.

### Interface HTTP

```text
src/interface/http/qr-access/qr-access.module.ts
src/interface/http/qr-access/qr-access.controller.ts
src/interface/http/qr-access/public-qr.controller.ts
src/interface/http/qr-access/dto/create-qr-access-response.dto.ts
src/interface/http/qr-access/dto/public-consumption-response.dto.ts
```

Se registró `QrAccessModule` en `AppModule`. Se reutiliza el `ComboSaleRepository` exportado por `OrderModule`.

## 6. Endpoints y resultados comprobados

### Emisión administrativa

```http
POST /api/v1/combo-sales/:id/qr-access
```

- Requiere JWT y roles autorizados (verificar que `RolesGuard` esté efectivamente aplicado).
- Emisión probada satisfactoriamente para una venta de desarrollo.
- Campos devueltos: `qrAccessId`, `comboSaleId`, `token`, `createdAt`, `expiresAt`.
- **No se documenta el token real** porque es una credencial de acceso.

### Consulta pública

```http
GET /api/v1/public/qr/:token
```

- Consulta válida comprobada sin JWT administrativo.
- Ejemplo de respuesta real observada:

```json
{
  "comboName": "Combo Premium",
  "totalUnits": 12,
  "deliveredUnits": 2,
  "pendingUnits": 10,
  "status": "OPEN"
}
```

- La respuesta no expone UUID internos ni `companyId`.
- Persistencia de `qr_access` verificada directamente en PostgreSQL.

**Limitación:** estas pruebas no sustituyen las pruebas de token inválido, revocado, expirado, regenerado o concurrencia.

## 7. Punto exacto de reanudación

**Último paso confirmado:** consulta pública por token con HTTP 200 y datos correctos.

**Pendiente inmediato:** implementar o confirmar `RevokeQrAccessUseCase` y el endpoint `DELETE`, luego ejecutar pruebas de revocación y regeneración.

### 7.1 Comprobar endpoint DELETE

```http
DELETE /api/v1/combo-sales/:id/qr-access
```

Debe estar protegido por `JwtAuthGuard`, `RolesGuard` y roles permitidos; obtener `companyId` del usuario autenticado y devolver `204 No Content`.

### 7.2 Prueba controlada con venta de desarrollo

ID de venta utilizado:

```text
624be74b-b685-4076-badd-a336f45ff295
```

1. Confirmar que el token actual devuelve 200.
2. Ejecutar DELETE con JWT administrativo; esperar 204.
3. Consultar el token anterior; esperar 404.
4. Verificar `active = false` y `revoked_at` informado.
5. Emitir otro acceso mediante POST; guardar el token **fuera de logs y documentación**.
6. Verificar token antiguo 404, token nuevo 200.
7. Confirmar exactamente un acceso activo por venta.

### SQL de comprobación

```sql
SELECT id, combo_sale_id, active, created_at, revoked_at
FROM qr_access
WHERE combo_sale_id = '624be74b-b685-4076-badd-a336f45ff295'
ORDER BY created_at DESC;

SELECT COUNT(*) AS active_accesses
FROM qr_access
WHERE combo_sale_id = '624be74b-b685-4076-badd-a336f45ff295'
  AND active = true;
```

Tras DELETE, `active_accesses = 0`. Tras nueva emisión, `active_accesses = 1`.

## 8. Backlog ordenado

1. **P0:** completar/validar `RevokeQrAccessUseCase` y endpoint DELETE.
2. **P0:** pruebas de token inválido, revocado, regenerado y expirado.
3. **P0:** verificar roles en POST y DELETE, aislamiento multiempresa y revocación concurrente.
4. **P0 antes de Internet:** HTTPS, rate limiting, no almacenar tokens en logs ni cachés, política de reimpresión.
5. **P1:** Angular Admin: generar, mostrar y descargar QR en detalle de venta.
6. **P1:** confirmar regeneración con advertencia de invalidación del QR anterior.
7. **P1:** Angular Client responsive con ruta `/q/:token`.
8. **P1:** consultar saldo desde móvil y mostrar estados de acceso inválido/vencido.
9. **P2:** controles de UX corporativa: logo por empresa, usuario, rol, logout y temas.
10. **P2:** Products/Inventory reales después de definir composición de combos.

## 9. Notas técnicas importantes

- El token funciona como credencial de posesión: no compartirlo en commits, capturas ni mensajes públicos.
- La revocación actual del repositorio es una actualización independiente. Para producción, coordinarla con el mismo bloqueo transaccional utilizado en regeneración para evitar carreras.
- El índice único parcial impide dos accesos activos simultáneos; no sustituye la comprobación de permisos.
- La consulta pública no debe aceptar `companyId` enviado por el cliente.
- Compilar y arrancar NestJS verifica la integración de módulos, pero no demuestra por sí solo que todos los flujos funcionen.

---
**Próximo trabajo:** cerrar DELETE + pruebas de seguridad; luego generar QR visual en Angular Admin.
