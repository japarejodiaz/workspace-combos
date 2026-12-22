# App Combos | Reglas de negocio: QR Access

**Fecha:** 19/12/2026  
**Estado:** Propuesta de reglas para validar antes de implementar  
**Sprint:** QR Token, generación de QR y consulta pública  
**Alcance:** NestJS, PostgreSQL, Angular Admin y futuro Angular Client

## 1. Contexto y objetivo

- La venta (`ComboSale`) y las entregas (`DeliveryLog`) ya existen y funcionan.
- `QrAccess` representa el permiso de consulta pública de una venta, no la venta en sí.
- El cliente podrá escanear un QR desde el teléfono y consultar unidades compradas, entregadas y pendientes, sin iniciar sesión en el Admin.
- **En esta primera versión el QR es de solo lectura.** Solicitar entregas desde el móvil queda fuera del alcance.

## 2. Reglas de negocio propuestas

| ID | Regla | Criterio de aceptación |
|---|---|---|
| QR-001 | Solo puede existir **un acceso QR activo por ComboSale**. | No se pueden crear dos accesos activos para la misma venta. |
| QR-002 | El acceso QR pertenece a una empresa y a una venta concreta. | `companyId` y `comboSaleId` son obligatorios; se verifica que la venta pertenezca a la empresa. |
| QR-003 | La emisión y revocación del acceso requieren JWT administrativo y autorización por rol. | Usuarios no autorizados reciben 401/403 según corresponda. |
| QR-004 | La consulta pública no requiere JWT administrativo. | Un token válido permite consultar únicamente la vista pública autorizada. |
| QR-005 | El token debe ser aleatorio, impredecible y no derivarse del UUID de venta. | Generar 32 bytes con `crypto.randomBytes(32)` y codificar como `base64url`. |
| QR-006 | Persistir únicamente un hash criptográfico del token. | Guardar SHA-256 hexadecimal (64 caracteres), nunca el token en claro. |
| QR-007 | La regeneración invalida el acceso anterior. | Revocar el anterior y crear el nuevo en una transacción; el token antiguo deja de funcionar. |
| QR-008 | El acceso puede revocarse manualmente. | Un acceso revocado nunca permite consultas posteriores. |
| QR-009 | La expiración será configurable y opcional en la primera versión. | Si `expiresAt` existe y ya pasó, se rechaza la consulta. |
| QR-010 | Una venta cerrada puede seguir siendo consultable. | `CLOSED` no revoca automáticamente el QR; la revocación es independiente. |
| QR-011 | El QR solo permite leer el consumo. | No se permiten entregas, cambios de estado ni modificaciones mediante el token público. |
| QR-012 | La respuesta pública debe minimizar datos. | Exponer nombre del combo, totales, entregadas, pendientes y estado; omitir UUID internos, `companyId`, usuarios y datos personales. |
| QR-013 | La consulta pública debe ser segura frente a abuso. | Aplicar rate limiting, HTTPS y respuestas genéricas para tokens inválidos, vencidos o revocados. |
| QR-014 | No registrar tokens en logs ni analítica. | Redactar rutas y parámetros sensibles; configurar `Cache-Control: no-store` y `Referrer-Policy: no-referrer`. |
| QR-015 | La interfaz del cliente será web responsive. | El QR abre una URL HTTPS en navegador móvil, sin requerir app nativa. |

## 3. Contratos propuestos

### Administración (JWT + roles)

- `POST /api/v1/combo-sales/:id/qr-access`: emitir o regenerar acceso según política definida.
- `DELETE /api/v1/combo-sales/:id/qr-access`: revocar acceso.
- La administración siempre obtiene `companyId` del contexto autenticado, no del cuerpo de la petición.

### Consulta pública

- `GET /api/v1/public/qr/:token`: consultar saldo y estado de una venta con token válido.
- Ejemplo de respuesta pública (estructura ilustrativa, no datos reales):

```json
{
  "comboName": "Combo Premium",
  "totalUnits": 12,
  "deliveredUnits": 2,
  "pendingUnits": 10,
  "status": "OPEN"
}
```

## 4. Persistencia propuesta

Tabla `qr_access`:

- `id` UUID, clave primaria.
- `company_id` UUID, obligatorio.
- `combo_sale_id` UUID, obligatorio, FK a `combo_sales(id)`.
- `token_hash` VARCHAR(64), único, obligatorio.
- `active` BOOLEAN, valor inicial `true`.
- `created_at` TIMESTAMP, obligatorio.
- `expires_at` TIMESTAMP nullable.
- `revoked_at` TIMESTAMP nullable.

Índices: por empresa, por venta y **único parcial sobre `combo_sale_id` cuando `active = true`**. Se debe verificar que el diseño permita conservar historial de tokens revocados.

**Nota:** sí se requiere migración SQL para este sprint; confirmar las convenciones existentes antes de aplicarla.

## 5. Decisión técnica pendiente: volver a mostrar el QR

Como el backend solo almacena el hash, **no puede reconstruir el token original**. Antes de programar, elegir una política:

1. **Emisión única visible:** mostrar o descargar el QR solo al crearlo; si se pierde, regenerarlo e invalidar el anterior.
2. **Recuperación administrada:** almacenar el token cifrado con gestión de claves para poder mostrarlo nuevamente. Mayor complejidad y riesgo.

**Recomendación para MVP:** opción 1. Aclarar al operador que debe descargar/imprimir el QR al emitirlo.

## 6. Validaciones obligatorias

- Un token válido y activo devuelve 200 con datos públicos mínimos.
- Token inválido, expirado o revocado no revela si la venta existe.
- Regenerar invalida el token anterior.
- No se emiten dos accesos activos concurrentes para una misma venta.
- Un administrador de otra empresa no puede emitir, revocar ni consultar administrativamente el acceso.
- La venta `CLOSED` conserva consulta pública si el acceso sigue activo y no expiró.
- El endpoint público nunca modifica `ComboSale` ni `DeliveryLog`.
- Los números respetan `pendingUnits = max(0, totalUnits - deliveredUnits)`.
- No se exponen tokens en logs, cabeceras de referer hacia terceros ni respuestas de listados.

## 7. Orden del sprint

1. Validar reglas QR-001 a QR-015 y la política de reimpresión.
2. Crear migración PostgreSQL `qr_access`.
3. Crear entidad de dominio y entidad TypeORM.
4. Crear contrato e implementación de repositorio.
5. Implementar emisión segura y revocación transaccional.
6. Implementar consulta pública de solo lectura.
7. Probar seguridad, multiempresa, expiración y concurrencia.
8. Mostrar y permitir descargar el QR desde Angular Admin.
9. Crear Angular Client con ruta `/q/:token`.
10. Validar en navegador móvil real.

## 8. Fuera de alcance de este sprint

- Solicitar o registrar entregas desde el cliente QR.
- Pagos, transferencias de saldo o compartir acceso entre clientes.
- Inventario real y descuento automático de productos.
- Aplicación Android/iOS nativa.

## 9. Relación con backlog existente

- Productos e Inventario continúan como mocks.
- Futuro dominio: `Product` -> composición de `Combo` -> ventas -> inventario.
- Pendiente UI Admin: logo y nombre de empresa, usuario/rol, logout, temas claro/oscuro/corporativo.

---
**Siguiente tarea:** aprobar las reglas y la política de reimpresión antes de crear la migración.
