# 📋 Task Manager - Aplicación Web con Angular 21 + Supabase

## Descripción del Proyecto

Aplicación web de gestión de tareas (To-Do) desarrollada con **Angular 21** y **Supabase** como backend.
Implementa autenticación completa con JWT, autorización por roles (usuario/admin), operaciones CRUD y despliegue en producción.

## 🛠️ Tecnologías Utilizadas

| Tecnología | Versión | Uso |
|-----------|---------|-----|
| Angular | 21 | Framework Frontend (Standalone Components, Signals) |
| TypeScript | 5.3+ | Lenguaje de programación |
| Supabase | - | Backend as a Service (Auth JWT + PostgreSQL) |
| Angular Router | 21 | Navegación SPA con Guards |
| Reactive Forms | 21 | Formularios con validaciones |
| CSS | - | Estilos sin framework externo |

## 📁 Estructura del Proyecto

```
src/app/
├── core/                       # Servicios singleton, guards, interceptors
│   ├── guards/
│   │   ├── auth.guard.ts       # Protege rutas de usuarios no autenticados
│   │   └── role.guard.ts       # Protege rutas solo para administradores
│   ├── interceptors/
│   │   └── auth.interceptor.ts # Añade JWT automáticamente a peticiones HTTP
│   └── services/
│       └── auth.service.ts     # Login, registro, logout, estado de auth
│
├── shared/                     # Componentes y modelos reutilizables
│   ├── components/
│   │   ├── navbar/             # Barra de navegación dinámica
│   │   └── loader/             # Spinner de carga
│   └── models/
│       ├── user.model.ts       # Interface del usuario
│       └── tarea.model.ts      # Interface de la tarea
│
├── features/                   # Módulos funcionales
│   ├── auth/pages/
│   │   ├── login/              # Página de login
│   │   └── register/           # Página de registro
│   ├── dashboard/pages/
│   │   └── dashboard/          # Panel principal con estadísticas
│   ├── home/                   # Página de inicio pública
│   ├── not-found/              # Página 404
│   └── tareas/
│       ├── pages/
│       │   ├── list/           # Listado de tareas
│       │   ├── detail/         # Detalle de una tarea
│       │   ├── create/         # Crear nueva tarea
│       │   └── edit/           # Editar tarea (solo admin)
│       └── services/
│           └── tarea.service.ts # CRUD completo de tareas
│
├── app.ts                      # Componente raíz
├── app.config.ts               # Configuración de la aplicación
└── app.routes.ts               # Definición de rutas
```

## 🚀 Instrucciones de Instalación

### Prerrequisitos
- Node.js 20 o superior
- npm 10 o superior
- Angular CLI (`npm install -g @angular/cli`)

### Pasos

```bash
# 1. Clonar el repositorio
git clone <URL_DEL_REPOSITORIO>

# 2. Entrar en la carpeta del proyecto
cd task-manager

# 3. Instalar dependencias
npm install

# 4. Configurar variables de entorno
# Editar src/environments/environment.ts con tus claves de Supabase

# 5. Ejecutar en modo desarrollo
ng serve

# 6. Abrir en el navegador
# http://localhost:4200
```

## 🔑 Variables de Entorno

Editar el archivo `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  supabaseUrl: 'https://TU-PROYECTO.supabase.co',
  supabaseKey: 'TU-ANON-KEY-AQUI'
};
```

Las claves se obtienen de: **Supabase Dashboard → Settings → API**

## 🗄️ Configuración de la Base de Datos (Supabase)

Ejecutar en el **SQL Editor** de Supabase:

```sql
-- Crear tabla de tareas
CREATE TABLE tareas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  titulo TEXT NOT NULL,
  descripcion TEXT,
  completada BOOLEAN DEFAULT false,
  usuario_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar Row Level Security (RLS)
ALTER TABLE tareas ENABLE ROW LEVEL SECURITY;

-- Política: los usuarios autenticados pueden ver todas las tareas
CREATE POLICY "Usuarios autenticados pueden ver tareas"
  ON tareas FOR SELECT
  TO authenticated
  USING (true);

-- Política: los usuarios autenticados pueden crear tareas
CREATE POLICY "Usuarios autenticados pueden crear tareas"
  ON tareas FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = usuario_id);

-- Política: los admin pueden actualizar cualquier tarea
CREATE POLICY "Admin puede actualizar tareas"
  ON tareas FOR UPDATE
  TO authenticated
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

-- Política: los admin pueden eliminar cualquier tarea
CREATE POLICY "Admin puede eliminar tareas"
  ON tareas FOR DELETE
  TO authenticated
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );
```

### Crear usuario Admin

En Supabase Dashboard → Authentication → Users → Seleccionar un usuario → Edit User → Raw User Meta Data:

```json
{
  "nombre": "Admin",
  "role": "admin"
}
```

## 👤 Cuentas de Prueba

| Rol | Email | Contraseña |
|------|-------|-----------|
| Admin | admin@taskmanager.com | Admin123! |
| Usuario | usuario@taskmanager.com | User123! |

## 🌐 URL de Despliegue

**URL**: [https://tu-app.vercel.app](https://tu-app.vercel.app)

*(Reemplazar con la URL real después del despliegue)*

## 🔒 Funcionalidades Implementadas

### Autenticación (RA6)
- ✅ Registro con nombre, email, contraseña y confirmación
- ✅ Validaciones: email válido, contraseña mín. 6 caracteres, contraseñas coinciden
- ✅ Login con email y contraseña
- ✅ JWT almacenado en localStorage
- ✅ Logout con limpieza de estado
- ✅ AuthGuard para rutas privadas
- ✅ RoleGuard para permisos de admin
- ✅ Página 404

### CRUD de Tareas (RA6)
- ✅ Listado completo de tareas
- ✅ Vista de detalle individual
- ✅ Crear tarea (usuarios autenticados)
- ✅ Editar tarea (solo admin)
- ✅ Eliminar tarea con confirmación (solo admin)

### Interfaz y Estado (RA8)
- ✅ Navbar dinámica según estado de autenticación
- ✅ Páginas: Home, Login, Registro, Dashboard, Tareas, Detalle, 404
- ✅ Loaders durante peticiones HTTP
- ✅ Mensajes de éxito/error
- ✅ AuthService y TareaService con CRUD completo
- ✅ Interceptor HTTP con JWT
- ✅ Estado reactivo con Signals

### Documentación (RA7)
- ✅ README completo
- ✅ TSDoc en servicios y guards

## 📸 Capturas de Pantalla

*(Añadir capturas de pantalla de la aplicación funcionando)*

## Autor

**Nombre del alumno** - Proyecto Final DAW
