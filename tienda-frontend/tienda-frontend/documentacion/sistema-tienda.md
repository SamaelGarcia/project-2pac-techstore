# Sistema de Tienda - Frontend

## Descripción General

El sistema de tienda es una aplicación web desarrollada en React con TypeScript que permite la gestión de una tienda online con múltiples tipos de usuarios y funcionalidades específicas para cada rol.

## Datos Iniciales del Sistema

Al ejecutar el sistema por primera vez, se crean automáticamente los siguientes datos:

### Usuarios por Defecto
- **admin@admin.com** / **admin** (ADMINISTRADOR)
- **tecnico@tecnico.com** / **tecnico** (TECNICO)  
- **vendedor@vendedor.com** / **vendedor** (VENDEDOR)
- **cliente@cliente.com** / **cliente** (CLIENTE)

### Categorías de Productos
1. **Electrónicos** - Productos electrónicos en general
2. **Computadoras** - PCs, laptops, tablets
3. **Smartphones** - Teléfonos móviles
4. **Accesorios** - Accesorios para dispositivos
5. **Hardware** - Componentes de hardware

### Categorías de Servicios
1. **Reparación** - Servicios de reparación
2. **Mantenimiento** - Servicios de mantenimiento
3. **Instalación** - Servicios de instalación
4. **Consultoría** - Servicios de consultoría
5. **Software** - Software y aplicaciones

### Roles del Sistema
- **ADMINISTRADOR** - Acceso completo al sistema
- **VENDEDOR** - Gestión de productos
- **CLIENTE** - Acceso a catálogos y creación de órdenes
- **TECNICO** - Gestión de servicios

## Arquitectura del Sistema

### Tecnologías Utilizadas
- **Frontend**: React 18 + TypeScript + Vite
- **Estilos**: TailwindCSS
- **Estado Global**: Zustand
- **Enrutamiento**: React Router DOM
- **Validaciones**: Yup
- **HTTP Client**: Fetch API

### Estructura del Proyecto
```
tienda-frontend/
├── src/
│   ├── core/                    # Lógica de negocio
│   │   ├── actions/            # Acciones para APIs
│   │   ├── api/                # Configuración de APIs
│   │   └── models/             # Interfaces de datos
│   ├── infrastructure/         # Configuraciones
│   │   ├── enums/              # Enumeraciones
│   │   ├── interfaces/         # Interfaces de respuesta
│   │   └── validations/        # Esquemas de validación
│   ├── presentation/           # Capa de presentación
│   │   ├── components/         # Componentes reutilizables
│   │   ├── hooks/              # Hooks personalizados
│   │   ├── pages/              # Páginas por rol
│   │   └── stores/             # Estados globales
│   └── router/                 # Configuración de rutas
```

## Roles del Sistema

### 1. ADMINISTRADOR
**Funcionalidades:**
- Gestión completa de usuarios (crear, editar, eliminar)
- Gestión de categorías (productos y servicios)
- Gestión de productos y servicios
- Gestión de órdenes (ver todas, cambiar estados)
- Dashboard administrativo
- Acceso a todas las funcionalidades del sistema

**Páginas principales:**
- `/admin` - Dashboard administrativo
- `/admin/users` - Gestión de usuarios
- `/admin/categories` - Gestión de categorías
- `/admin/products` - Gestión de productos
- `/admin/services` - Gestión de servicios
- `/admin/orders` - Gestión de órdenes

### 2. VENDEDOR
**Funcionalidades:**
- Gestión de sus propios productos
- Ver y gestionar órdenes relacionadas con sus productos
- Dashboard personal
- Cambiar estados de órdenes de sus productos

**Páginas principales:**
- `/vendor` - Dashboard del vendedor
- `/vendor/products` - Gestión de productos propios
- `/vendor/orders` - Órdenes de sus productos

### 3. TECNICO
**Funcionalidades:**
- Gestión de sus propios servicios
- Ver y gestionar órdenes relacionadas con sus servicios
- Dashboard personal
- Cambiar estados de órdenes de sus servicios

**Páginas principales:**
- `/technician` - Dashboard del técnico
- `/technician/services` - Gestión de servicios propios
- `/technician/orders` - Órdenes de sus servicios

### 4. CLIENTE
**Funcionalidades:**
- Ver catálogo de productos y servicios
- Crear órdenes de compra
- Ver historial de sus órdenes
- Dashboard personal

**Páginas principales:**
- `/client` - Dashboard del cliente
- `/catalog` - Catálogo de productos y servicios
- `/client/orders` - Historial de órdenes

## Entidades del Sistema

### Usuarios
- **Campos**: email, firstName, lastName, password, roles[]
- **Operaciones**: Crear, editar, eliminar (solo admin)
- **Autenticación**: JWT con roles incluidos

### Categorías
- **Campos**: name, type (PRODUCTO o SERVICIO)
- **Operaciones**: Crear, editar, eliminar (solo admin)
- **Uso**: Clasificar productos y servicios

### Productos
- **Campos**: name, description, price, stock, categoryId, sellerId
- **Operaciones**: 
  - Admin: CRUD completo
  - Vendedor: CRUD de sus propios productos
  - Cliente: Solo lectura en catálogo

### Servicios
- **Campos**: name, description, price, categoryId, technicianId
- **Operaciones**:
  - Admin: CRUD completo
  - Técnico: CRUD de sus propios servicios
  - Cliente: Solo lectura en catálogo

### Órdenes
- **Campos**: userId, totalAmount, status, orderDetails[]
- **Estados**: PENDIENTE, EN_PROCESO, COMPLETADA, CANCELADA
- **Detalles**: productId/serviceId, quantity, unitPrice
- **Operaciones**:
  - Cliente: Crear órdenes, ver sus órdenes
  - Vendedor/Técnico: Ver y cambiar estado de órdenes relacionadas
  - Admin: Ver todas, gestión completa

## Flujo de Trabajo

### 1. Registro y Autenticación
1. Los usuarios se registran en `/register`
2. Admin asigna roles específicos
3. Login genera JWT con roles incluidos
4. Token se almacena en localStorage
5. Rutas protegidas verifican roles

### 2. Gestión de Catálogo
1. Admin crea categorías para productos y servicios
2. Vendedores crean productos en sus categorías
3. Técnicos crean servicios en sus categorías
4. Productos y servicios aparecen en catálogo público

### 3. Proceso de Compra
1. Cliente navega catálogo (`/catalog`)
2. Selecciona productos/servicios
3. Crea orden con detalles específicos
4. Sistema calcula total automáticamente
5. Orden queda en estado PENDIENTE

### 4. Gestión de Órdenes
1. Vendedor/Técnico ve órdenes relacionadas
2. Puede cambiar estado: PENDIENTE → EN_PROCESO → COMPLETADA
3. Cliente ve actualizaciones en tiempo real
4. Admin supervisa todo el proceso

## Características Técnicas

### Autenticación y Autorización
- JWT con claims de roles
- Protección de rutas por rol
- Validación de token en cada request
- Auto-logout cuando token expira

### Estado Global
- Zustand para autenticación
- Estados locales para formularios
- Hooks personalizados para APIs

### Validaciones
- Yup para esquemas de validación
- Validación en frontend y backend
- Mensajes de error personalizados

## Seguridad

### Protección de Rutas
- Verificación de autenticación
- Validación de roles específicos
- Redirección automática según rol

### Manejo de Datos Sensibles
- Tokens en localStorage (consideración de seguridad)
- No exposición de IDs internos
- Validación de permisos en cada acción

## Mejoras Implementadas

### Optimizaciones
- Componentes modulares y reutilizables
- Hooks personalizados para lógica común
- Separación clara de responsabilidades
- Arquitectura escalable por capas

## Consideraciones de Desarrollo

### Buenas Prácticas Aplicadas
- Tipado estricto con TypeScript
- Separación de concerns (presentación, lógica, datos)
- Componentes funcionales con hooks
- Manejo consistente de errores
- Código limpio y mantenible

### Estructura de Archivos
- Organización por funcionalidad
- Separación clara entre capas
- Nomenclatura consistente
- Importaciones relativas organizadas 