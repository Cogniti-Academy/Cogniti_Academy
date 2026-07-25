# Cogniti Academy

Plataforma de e-learning para desarrolladores de software. Permite a los usuarios explorar cursos, inscribirse, ver lecciones con video de YouTube y contenido textual. Los administradores pueden crear, editar y eliminar cursos desde un panel dedicado.

---

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | Next.js 16 (App Router) + React 19 |
| Autenticación | NextAuth v4 (Google, GitHub) + JWT propio (credenciales) |
| Backend | Express.js |
| Base de datos | MongoDB Atlas |
| Estilos | CSS global con design system propio (tema navy/teal) |

---

## Estructura del proyecto

```
cogniti-academy/
├── app/                        # Next.js App Router
│   ├── page.js                 # Login
│   ├── register/page.js        # Registro
│   ├── dashboard/page.js       # Mis cursos (cursos inscritos)
│   ├── courses/page.js         # Catálogo de cursos
│   ├── courses/[id]/page.js    # Visor de lecciones
│   ├── admin/page.js           # Panel de administración
│   ├── components/
│   │   ├── Sidebar.js          # Sidebar reutilizable
│   │   └── TopLoader.js        # Barra de progreso de navegación
│   ├── api/auth/[...nextauth]/ # Handler de NextAuth
│   ├── AuthProvider.js         # SessionProvider wrapper
│   ├── layout.js               # Root layout
│   └── globals.css             # Design system
├── lib/
│   └── session.js              # Gestión de sesión (localStorage + helpers)
├── server/                     # API Express
│   ├── index.js                # Endpoints REST
│   ├── models/User.js          # Conexión MongoDB (singleton)
│   ├── set-admin.js            # Script CLI para asignar rol admin
│   ├── migrate.js              # Migración inicial de users.json a Atlas
│   └── .env                    # Variables de entorno del backend
├── .env                        # Variables de entorno del frontend
└── docs/wireframes/            # Diseños y wireframes
```

---

## Requisitos previos

- Node.js 18+
- Cuenta en [MongoDB Atlas](https://www.mongodb.com/atlas) con un cluster activo
- Credenciales OAuth de [Google](https://console.cloud.google.com/) y [GitHub](https://github.com/settings/developers) (opcionales)

---

## Instalación

### 1. Clonar el repositorio

```bash
git clone <url-del-repo>
cd cogniti-academy
```

### 2. Instalar dependencias del frontend

```bash
npm install
```

### 3. Instalar dependencias del backend

```bash
cd server
npm install
cd ..
```

---

## Variables de entorno

### Frontend — `.env` (raíz del proyecto)

```env
NEXT_PUBLIC_API_URL=http://localhost:4000

NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<tu-secret-aleatorio>

GOOGLE_CLIENT_ID=<tu-google-client-id>
GOOGLE_CLIENT_SECRET=<tu-google-client-secret>

GITHUB_CLIENT_ID=<tu-github-client-id>
GITHUB_CLIENT_SECRET=<tu-github-client-secret>
```

### Backend — `server/.env`

```env
MONGODB_URI=mongodb+srv://<usuario>:<password>@<cluster>.mongodb.net/<dbname>
JWT_SECRET=<tu-jwt-secret>
PORT=4000
```

---

## Ejecutar en desarrollo

Necesitas dos terminales corriendo en paralelo:

**Terminal 1 — Backend:**
```bash
cd server
node index.js
```

**Terminal 2 — Frontend:**
```bash
npm run dev
```

La app estará disponible en `http://localhost:3000` y la API en `http://localhost:4000`.

---

## Asignar rol de administrador

Para dar acceso al panel admin a un usuario registrado:

```bash
cd server
node set-admin.js <email@ejemplo.com>
```

El usuario debe cerrar sesión y volver a iniciar sesión para que el nuevo rol tome efecto.

---

## Endpoints de la API

### Autenticación

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/auth/register` | Registrar nuevo usuario |
| POST | `/api/auth/login` | Login con credenciales |
| POST | `/api/auth/oauth-token` | Generar JWT para usuarios OAuth |
| GET | `/api/auth/me` | Verificar token activo |

### Cursos

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/api/courses` | — | Listar todos los cursos |
| GET | `/api/courses/:id` | ✓ | Obtener curso con lecciones (requiere inscripción o ser admin) |
| POST | `/api/courses` | Admin | Crear curso |
| PUT | `/api/courses/:id` | Admin | Editar curso |
| DELETE | `/api/courses/:id` | Admin | Eliminar curso |

### Inscripciones

| Método | Ruta | Auth | Descripción |
|---|---|---|---|
| GET | `/api/enrollments` | ✓ | Listar cursos inscritos del usuario |
| POST | `/api/enrollments/:courseId` | ✓ | Inscribirse en un curso |
| DELETE | `/api/enrollments/:courseId` | ✓ | Darse de baja de un curso |

---

## Funcionalidades

- **Login** con email/contraseña o OAuth (Google, GitHub)
- **Registro** de nuevos usuarios con validación y hash de contraseña (bcrypt)
- **Catálogo de cursos** con cards de ancho fijo
- **Inscripción y baja** de cursos
- **Visor de lecciones** con video de YouTube embebido, contenido textual y navegación anterior/siguiente
- **Dashboard** con cursos inscritos en tiempo real
- **Panel admin** para crear, editar y eliminar cursos con lecciones
- **Roles**: `student` (por defecto) y `admin`
- **Barra de progreso** de navegación entre rutas (TopLoader)
- **Sesión persistente** en localStorage para credenciales, NextAuth para OAuth
