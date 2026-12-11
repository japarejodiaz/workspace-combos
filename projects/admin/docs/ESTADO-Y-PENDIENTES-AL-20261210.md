# App Backend Combos
## Bitácora de Desarrollo
### Fecha: 03/12/2026

---

# Estado General

Se completó exitosamente la primera versión funcional del módulo:

```text
QR Sales
```

consumiendo datos reales provenientes del backend.

---

# Dashboard

## Estado

```text
✅ COMPLETADO
```

---

## Funcionalidades

### Dashboard Summary

```http
GET /dashboard/summary
```

KPIs:

```text
QR Activos

Comandas Abiertas

Mesas Ocupadas

Entregas Hoy

Combos Activos

Pendientes
```

---

### Dashboard Active QR Sales

```http
GET /dashboard/active-qr-sales
```

Listado de consumos activos:

```text
Directos

Por Mesa
```

---

# Corrección de Bug Crítico

## Problema

Después del Login:

```text
Login
 ↓
Dashboard
 ↓
Datos no se renderizaban
```

---

Los datos aparecían solamente al hacer clic nuevamente en:

```text
Dashboard
```

desde el menú.

---

## Investigación

Se descartó:

```text
Backend

JWT

Interceptor

RouterOutlet

Dashboard Component

Doble Instancia

Servicios HTTP
```

---

## Solución

### AuthGuard

Cambio:

```ts
router.navigate(...)
```

por:

```ts
router.createUrlTree(...)
```

---

Implementación:

```ts
return tokenService.isAuthenticated()
  ? true
  : router.createUrlTree([
      '/login',
    ]);
```

---

### Dashboard

Uso de:

```ts
ChangeDetectorRef
```

---

Implementación:

```ts
this.cdr.markForCheck();
```

después de actualizar:

```ts
summary

activeQrSales
```

---

## Resultado

```text
✅ Dashboard renderiza correctamente
después del Login.
```

---

# QR Sales Module

## Estado

```text
✅ QR Sales v1 Operativo
```

---

## Ruta

```text
/qr-sales
```

---

## Menú

```text
Dashboard

Mesas

Comandas

Ventas QR

Combos

Usuarios
```

---

Sidebar actualizado:

```html
routerLink="/qr-sales"
```

---

## Integración

Actualmente reutiliza:

```http
GET /dashboard/active-qr-sales
```

---

# Funcionalidades Implementadas

## Tabla

Columnas:

```text
Tipo

Mesa

Comanda

Combo

Compradas

Entregadas

Pendientes
```

---

## Badges

Directa:

```text
📱 Directa
```

---

Mesa:

```text
🍽 Mesa
```

---

## Pendientes

Visualización mediante badge.

Ejemplos:

```text
12

10

8

2
```

---

## Ordenación

Orden por:

```text
pendingUnits DESC
```

---

Resultado:

```text
Mayor urgencia primero.
```

---

## Filtros

Implementados:

```text
Todas

Directas

Mesas
```

---

Filtro funcional mediante:

```ts
filteredSales
```

---

## KPI Operativos

Implementados:

```text
Ventas Activas

Pendientes

Directas

Mesas
```

---

Ejemplo actual:

```text
Ventas Activas: 5

Pendientes: 40

Directas: 4

Mesas: 1
```

---

# Estado del Frontend

## Login

```text
✅
```

---

## Dashboard

```text
✅
```

---

## QR Sales

```text
✅
```

---

## Navegación

```text
✅
```

---

# Estado del Backend

## Users

```text
✅
```

---

## Companies

```text
✅
```

---

## Tables

```text
✅
```

---

## Orders

```text
✅
```

---

## Combos

```text
✅
```

---

## Combo Details

```text
✅
```

---

## Combo Sales

```text
✅
```

---

# Hallazgo de Negocio

Se confirmó que la mayoría de ventas activas son:

```text
DIRECT
```

---

Es decir:

```ts
orderId = null
```

en gran parte de los registros.

---

Por lo tanto:

```text
QR Sales
```

se convierte en módulo prioritario de operación.

---

# Backlog Inmediato

## Prioridad 1

### QR Sales v2

Agregar:

```text
Última actualización
```

---

Agregar:

```text
Botón Actualizar
```

---

Agregar KPIs:

```text
Compradas

Entregadas
```

---

Agregar:

```text
Acciones
```

por registro.

---

# Prioridad 2

## Products Module

Crear:

```text
/features/products
```

---

Ruta:

```text
/products
```

---

Primera versión:

```text
Mock
```

---

Tabla:

```text
Código

Nombre

Marca

Presentación

Activo
```

---

# Prioridad 3

## Inventory Module

Crear:

```text
/features/inventory
```

---

Ruta:

```text
/inventory
```

---

Primera versión:

```text
Mock
```

---

Tabla:

```text
Producto

Existencia

Mínimo

Estado
```

---

# Prioridad 4

## Backend QR Sales

Crear endpoint dedicado:

```http
GET /combo-sales
```

---

Actualmente QR Sales utiliza:

```http
GET /dashboard/active-qr-sales
```

---

Objetivo:

```text
Desacoplar QR Sales
del Dashboard.
```

---

# Prioridad 5

## Detalle de Venta

Ruta futura:

```text
/qr-sales/:id
```

---

Mostrar:

```text
Combo

Compradas

Entregadas

Pendientes

Mesa

Comanda

Historial
```

---

# Backlog UI

## Header

Agregar:

```text
Logo Empresa
```

---

Agregar:

```text
Usuario Logueado
```

---

Agregar:

```text
Rol
```

---

Agregar:

```text
Logout
```

---

# Temas

Preparar soporte:

```text
Google Theme
```

---

```text
Dark Theme
```

---

```text
Corporate Theme
```

---

# Roadmap

## Fase Actual

```text
Dashboard
✅

QR Sales
✅
```

---

## Próxima Fase

```text
Products
```

---

```text
Inventory
```

---

```text
Backend Combo Sales
```

---

```text
QR Sales Detail
```

---

# Estado del Proyecto

Infraestructura:

```text
JWT
✅

Guard
✅

Interceptor
✅

Layout
✅

Sidebar
✅
```

---

Backend:

```text
Dashboard Summary
✅

Dashboard Active QR Sales
✅

Combo Sales
✅

Orders
✅

Tables
✅
```

---

Frontend:

```text
Login
✅

Dashboard
✅

QR Sales
✅
```

---

Producto:

```text
Primera versión usable
del sistema administrativo
✅
```

---
Fin de actualización

Fecha:
03/12/2026
