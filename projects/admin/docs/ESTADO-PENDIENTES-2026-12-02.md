# App Backend Combos
## Bitácora de Desarrollo
### Fecha: 02/12/2026

---

# Estado General

Se completó la integración inicial entre:

```text
Angular Admin
↔
NestJS Backend
```

con autenticación JWT funcional y Dashboard operativo consumiendo datos reales.

---

# Dashboard Backend

## Endpoint Summary

Estado:

```text
✅ COMPLETADO
```

Endpoint:

```http
GET /api/v1/dashboard/summary
```

Respuesta actual:

```json
{
  "occupiedTables": 1,
  "openOrders": 1,
  "activeQrSales": 5,
  "deliveriesToday": 0,
  "activeCombos": 2,
  "pendingUnits": 40
}
```

---

# Dashboard Active QR Sales

## Objetivo

Mostrar consumos QR activos con unidades pendientes.

---

## Endpoint

```http
GET /api/v1/dashboard/active-qr-sales
```

Estado:

```text
✅ COMPLETADO
```

---

## DTO

```ts
comboCode

comboName

totalUnits

deliveredUnits

pendingUnits

saleType

tableCode?

orderNumber?
```

---

## Respuesta actual

Ejemplo:

```json
[
  {
    "comboCode": "CB001",
    "comboName": "Tobo 10 Cervezas",
    "totalUnits": 12,
    "deliveredUnits": 0,
    "pendingUnits": 12,
    "saleType": "DIRECT"
  }
]
```

---

# Refactor de Entidades

## Motivación

Eliminar SQL manual y trabajar mediante relaciones TypeORM.

---

## ComboSaleOrmEntity

Se agregaron relaciones:

```ts
sale.combo

sale.order
```

---

## CustomerOrderOrmEntity

Se agregó relación:

```ts
order.table
```

---

## Resultado

Queries más simples:

```ts
sale.combo
sale.order
order.table
```

y menor dependencia de joins SQL manuales.

---

# Descubrimiento de Negocio

## Ventas Directas vs Ventas por Mesa

Se descubrió que la mayoría de las ventas activas actuales son:

```text
DIRECT
```

porque:

```ts
orderId = null
```

en la mayoría de registros.

---

## Implicación

El Dashboard representa mejor:

```text
Consumos QR
```

que:

```text
Mesas
```

o:

```text
Comandas
```

---

# Frontend Angular

## Login

Estado:

```text
✅ COMPLETADO
```

Implementado:

```text
AuthService
TokenService
AuthGuard
AuthInterceptor
JWT Storage
```

---

## Flujo

```text
Login
 ↓
JWT
 ↓
Dashboard
```

---

# Dashboard Angular

## Summary

Estado:

```text
✅ Integrado
```

Consume:

```http
GET /dashboard/summary
```

---

## Active QR Sales

Estado:

```text
✅ Integrado
```

Consume:

```http
GET /dashboard/active-qr-sales
```

---

# Investigación del Bug de Render

## Síntoma

Después del Login:

```text
Dashboard QR

Cargando Dashboard...

Cargando consumos QR...
```

---

El Dashboard permanece en estado de carga inicial.

---

Al hacer clic manualmente en:

```text
Dashboard
```

desde el menú lateral:

```text
Los KPIs aparecen

La tabla aparece

Los datos aparecen
```

---

# Validaciones Realizadas

## Backend

```text
✅ Correcto
```

Las respuestas llegan correctamente.

---

## JWT

```text
✅ Correcto
```

---

## AuthGuard

```text
✅ Correcto
```

---

## Interceptor

```text
✅ Correcto
```

---

## RouterOutlet

```text
✅ Correcto
```

Actualmente:

```html
<router-outlet></router-outlet>
```

---

## Doble instancia Dashboard

```text
✅ DESCARTADO
```

---

Prueba realizada:

```ts
debugId = Math.random(...)
```

---

Consola:

```text
Dashboard Instance
ttrpwy5f8yb
```

Pantalla:

```text
Instancia:
ttrpwy5f8yb
```

---

Resultado:

```text
Misma instancia
```

---

# Validación Active QR Sales

Consola:

```text
ACTIVE SALES HTTP
5 registros
```

---

```text
STATE AFTER ASSIGN
5
```

---

```text
STATE AFTER 2S
5
```

---

Resultado:

```text
activeQrSales mantiene los datos
```

---

# Error Encontrado

Prueba usando:

```ts
ChangeDetectorRef
```

---

Resultado:

```text
ExpressionChangedAfterItHasBeenCheckedError
```

---

Conclusión:

```text
NO utilizar detectChanges()
```

como solución.

---

# Hipótesis Pendiente

Existe una condición en:

```text
Login
 ↓
saveToken
 ↓
navigateByUrl
 ↓
Dashboard
```

que provoca que el render inicial quede bloqueado hasta que ocurre una segunda navegación.

---

# Punto Exacto de Reanudación

## Prioridad 1

Resolver:

```text
Dashboard Render Bug
```

---

## Archivos a revisar

```text
LoginComponent

DashboardComponent

app.config.ts

main.ts

Router Configuration
```

---

## Primeras tareas

Eliminar temporalmente:

```ts
loadingSummary
loadingSales
```

---

Eliminar:

```ts
ChangeDetectorRef
```

---

Volver al dashboard mínimo funcional.

---

Verificar nuevamente:

```text
Login
 ↓
Dashboard
 ↓
Carga automática
```

sin interacción manual.

---

# Products

Estado:

```text
⬜ Mock pendiente
```

Ruta futura:

```text
/ products
```

Objetivo:

```text
Marca

Presentación

Volumen

Producto
```

---

# Inventory

Estado:

```text
⬜ Mock pendiente
```

Ruta futura:

```text
/ inventory
```

Objetivo:

```text
Entradas

Salidas

Ajustes

Stock
```

---

# Decisión Arquitectónica

No implementar inventario todavía.

---

Orden correcto:

```text
Product
 ↓
Combo Detail
 ↓
Combo
 ↓
ComboSale
 ↓
Inventory
```

---

# Backlog UI

Pendiente:

```text
Logo Empresa
```

arriba izquierda.

---

Pendiente:

```text
Usuario
Rol
Logout
```

arriba derecha.

---

Pendiente:

```text
Google Theme

Dark Theme

Corporate Theme
```

---

# Roadmap Inmediato

1.

```text
Resolver Dashboard Render Bug
```

---

2.

```text
Products Mock
```

---

3.

```text
Inventory Mock
```

---

4.

```text
QR Sales Module
```

---

# Estado del Proyecto

Backend:

```text
Dashboard Summary
✅

Dashboard Active QR Sales
✅

JWT
✅

TypeORM Relations
✅
```

---

Frontend:

```text
Login
✅

Guard
✅

Interceptor
✅

Dashboard Summary
✅

Dashboard Active QR Sales
✅

Dashboard Render Bug
⬜
```

---

Producto:

```text
MVP Administrativo Funcional
✅
```

---

Fin de actualización

Fecha de actualización:
02/12/2026
