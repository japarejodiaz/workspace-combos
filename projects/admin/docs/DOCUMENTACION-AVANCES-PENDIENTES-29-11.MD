# App Backend Combos
## Bitácora de Desarrollo
### Fecha Base: 29-11-2026

---

# Objetivo del Producto

Construir una plataforma multiempresa orientada a la gestión de consumos mediante QR.

La propuesta de valor principal no es la administración de mesas o comandas, sino:

```text
Compra de Combo
        ↓
Generación de QR
        ↓
Control de consumos
        ↓
Gestión de entregas
        ↓
Visualización y solicitud futura desde móvil
```

---

# Visión del Producto

## Admin

Aplicación Angular para:

- Operación diaria
- Supervisión
- Ventas QR
- Consumos pendientes
- Control de entregas

---

## Cliente QR (Fase Posterior)

Aplicación Web Responsive Mobile First.

Flujo:

```text
Cliente
   ↓
Escanea QR
   ↓
Visualiza saldo
   ↓
Visualiza consumos
   ↓
(Sprint futuro)
Solicita consumo
```

No se contempla App Android o iOS nativa inicialmente.

La estrategia es:

```text
Angular
+
Responsive
+
PWA
```

---

# Decisiones de Arquitectura

## Backend

NestJS

Arquitectura basada en:

```text
Domain
Application
Infrastructure
Interface
```

---

## Frontend

Angular 21

```text
Workspace
└── Admin
```

Preparado para:

```text
Workspace
├── Admin
└── Client QR
```

---

# Dominio Implementado

## Combos

Estado: Completo

Funciones:

- Crear Combo
- Obtener Combo
- Actualizar Combo
- Activar Combo
- Desactivar Combo

---

## Combo Sales

Estado: Completo

Funciones:

- Venta directa
- Venta asociada a comanda
- Consulta de ventas
- Integración con Deliveries
- Cierre automático

---

## Deliveries

Estado: Completo

Funciones:

- Registrar entrega
- Consultar historial
- Asociación a ComboSale

---

## Orders

Estado: Completo

Funciones:

- Crear comanda
- Consultar comando
- Obtener resumen
- Obtener sales por comanda
- Cerrar comanda
- Cancelar comanda

Endpoints relevantes:

```http
GET /orders/{id}/combo-sales
```

```http
GET /orders/{id}/summary
```

```http
GET /tables/{id}/order
```

---

# Dashboard

## Nueva Línea Funcional

Se decidió separar Dashboard como módulo propio.

Motivación:

```text
Dashboard
no pertenece
a Orders,
Combos
ni Deliveries.

Consume información transversal.
```

---

## DashboardModule

Estado: Completo

Componentes:

```text
DashboardController

GetDashboardSummaryUseCase

DashboardSummaryDto
```

---

## Endpoint

```http
GET /api/v1/dashboard/summary
```

Respuesta actual:

```json
{
  "occupiedTables": 1,
  "openOrders": 1,
  "activeQrSales": 4,
  "deliveriesToday": 0,
  "activeCombos": 2,
  "pendingUnits": 38
}
```

---

## KPIs Definidos

### Mesas Ocupadas

```text
Mesas con comanda OPEN
```

---

### Comandas Abiertas

```text
Orders OPEN
```

---

### QR Activos

```text
ComboSales OPEN
```

---

### Entregas Hoy

```text
Deliveries creadas hoy
```

---

### Combos Activos

```text
Combos activos
```

---

### Pendientes

```text
Total comprado
menos
Total entregado
```

---

# Angular

## Workspace

Creado correctamente.

Stack:

```text
Angular 21
Angular Material
SCSS
Standalone Components
```

---

## Estructura

```text
app/

core/

shared/

layouts/

features/
```

---

## Core

```text
auth
guards
interceptors
services
models
```

---

## Features

```text
auth
dashboard
tables
orders
qr-sales
combos
users
```

---

# Layout

Estado: Primera versión funcional

Componentes:

```text
Sidebar

Dashboard
```

Menú:

```text
Dashboard

Mesas

Comandas

Ventas QR

Combos

Usuarios
```

---

# Autenticación Angular

Estado: Completa V1

Componentes:

```text
LoginComponent

AuthService

TokenService

AuthInterceptor

AuthGuard
```

---

## Login

Backend:

```http
POST /auth/login
```

Respuesta:

```json
{
  "accessToken": "..."
}
```

---

## Token

Persistencia:

```text
localStorage

access_token
```

---

## Interceptor

Agrega automáticamente:

```http
Authorization: Bearer {token}
```

---

## Guard

Protege:

```text
/dashboard
```

y zonas privadas.

---

# Dashboard Angular

Estado: Funcional

Consume:

```http
GET /api/v1/dashboard/summary
```

---

## KPI visibles

```text
QR Activos

Comandas Abiertas

Mesas Ocupadas

Entregas Hoy

Combos Activos

Pendientes
```

---

## Actividad Operativa QR

Actualmente:

```text
Mock
```

Visualmente implementada.

---

# Decisiones de Producto

## Enfoque Principal

NO:

```text
Mesas
```

NO:

```text
Comandas
```

SÍ:

```text
Consumos QR
```

---

## Diferenciador

```text
Compra Combo
       ↓
Genera QR
       ↓
Controla Entregas
       ↓
Controla Saldo
```

---

# Backlog UI

## Layout Corporativo

Pendiente

---

### Esquina superior izquierda

Mostrar:

```text
Logo Empresa
Nombre Empresa
```

Ejemplo:

```text
Cervecería La Playa
```

---

### Esquina superior derecha

Mostrar:

```text
Usuario Logueado

Rol
```

Ejemplo:

```text
Juan Pérez

OWNER
```

---

### Menú Usuario

Pendiente

```text
Mi Perfil

Cambiar Contraseña

Cerrar Sesión
```

---

# Temas

Pendiente

---

## Light Theme

Inspirado en:

```text
Google Workspace
```

---

## Dark Theme

Inspirado en:

```text
Google Cloud Console
```

---

## Corporate Theme

Configurado por empresa.

Ejemplo:

```json
{
  "primaryColor": "#1A73E8",
  "logoUrl": "..."
}
```

---

# Próximo Sprint

## Backend

Implementar:

```http
GET /dashboard/active-qr-sales
```

Respuesta:

```json
[
  {
    "tableCode": "M03",
    "orderNumber": "CMD-00004",
    "comboCode": "CB001",
    "comboName": "Tobo 10 Cervezas",
    "pendingUnits": 4
  }
]
```

---

## Angular

Reemplazar Mock:

```text
Actividad Operativa QR
```

por datos reales.

---

## Nuevo Módulo Prioritario

```text
Consumos QR
```

Antes que:

```text
Mesas

Usuarios

Configuración
```

---

# Estado General

Backend

```text
✅ Completo para Dashboard Summary
```

Frontend

```text
✅ Login
✅ JWT
✅ Dashboard Real
✅ Sidebar
✅ Guard
✅ Interceptor
```

Producto

```text
✅ MVP Administrativo Funcional
```

Arquitectura

```text
✅ Lista para crecimiento
```

---
Fin del documento.
