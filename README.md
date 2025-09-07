# 📚 Plataforma Educativa - Historias Reales

Una plataforma educativa innovadora que utiliza historias reales y casos auténticos para crear experiencias de aprendizaje personalizadas con inteligencia artificial.

## 🚀 Características del MVP

### ✅ Funcionalidades Implementadas

- **Sistema de Autenticación Completo**
  - Registro de usuarios con perfil personalizado
  - Login seguro con JWT
  - Validación de formularios en tiempo real
  - Interfaz moderna y responsive

- **Perfil de Usuario Avanzado**
  - Datos básicos (nombre, edad, email)
  - Selección de intereses múltiples
  - Nivel educativo configurable
  - Seguimiento de progreso

- **Dashboard Personalizado**
  - Estadísticas de progreso
  - Información del perfil
  - Interfaz intuitiva y moderna

### 🔮 Próximas Funcionalidades

- Catálogo de historias reales
- Adaptación narrativa con IA
- Sistema de evaluación
- Gamificación y badges
- Comunidad y foros

## 🛠️ Tecnologías Utilizadas

### Backend
- **Node.js** con Express
- **MongoDB** con Mongoose
- **JWT** para autenticación
- **bcryptjs** para encriptación
- **express-validator** para validaciones
- **helmet** para seguridad
- **rate-limiting** para protección

### Frontend
- **React 18** con TypeScript
- **Tailwind CSS** para estilos
- **Axios** para peticiones HTTP
- **Context API** para estado global

## 📦 Instalación y Configuración

### Prerrequisitos
- Node.js (v16 o superior)
- MongoDB (local o Atlas)
- npm o yarn

### 1. Clonar el repositorio
```bash
git clone <tu-repositorio>
cd plataforma-educativa
```

### 2. Instalar dependencias
```bash
# Instalar dependencias de todos los proyectos
npm run install-all

# O instalar manualmente:
npm install
cd backend && npm install
cd ../frontend && npm install
```

### 3. Configurar variables de entorno

#### Backend
Copia el archivo de ejemplo y configura las variables:
```bash
cd backend
cp config.env.example .env
```

Edita el archivo `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/plataforma-educativa
JWT_SECRET=tu_jwt_secret_muy_seguro_aqui
NODE_ENV=development
```

#### Frontend
Crea un archivo `.env` en la carpeta frontend:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Iniciar MongoDB
Asegúrate de que MongoDB esté ejecutándose:
```bash
# Si tienes MongoDB instalado localmente
mongod

# O usa MongoDB Atlas (recomendado para desarrollo)
```

### 5. Ejecutar la aplicación

#### Opción 1: Ejecutar todo junto
```bash
npm run dev
```

#### Opción 2: Ejecutar por separado
```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

## 🌐 URLs de Acceso

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Health Check**: http://localhost:5000/api/health

## 📋 Endpoints de la API

### Autenticación
- `POST /api/auth/register` - Registro de usuario
- `POST /api/auth/login` - Login de usuario
- `GET /api/auth/me` - Obtener perfil del usuario
- `PUT /api/auth/profile` - Actualizar perfil

### Ejemplo de uso:
```bash
# Registro
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "nombre": "Juan Pérez",
    "email": "juan@ejemplo.com",
    "password": "123456",
    "edad": 25,
    "intereses": ["economia", "tecnologia"],
    "nivelEducativo": "universitario"
  }'
```

## 🎨 Estructura del Proyecto

```
plataforma-educativa/
├── backend/
│   ├── models/          # Modelos de MongoDB
│   ├── routes/          # Rutas de la API
│   ├── middleware/      # Middleware personalizado
│   └── server.js        # Servidor principal
├── frontend/
│   ├── src/
│   │   ├── components/  # Componentes React
│   │   ├── contexts/    # Context API
│   │   ├── services/    # Servicios API
│   │   ├── types/       # Tipos TypeScript
│   │   └── App.tsx      # Componente principal
│   └── public/          # Archivos estáticos
└── package.json         # Scripts principales
```

## 🔒 Seguridad

- Contraseñas encriptadas con bcrypt
- Tokens JWT con expiración
- Rate limiting para prevenir ataques
- Validación de entrada en frontend y backend
- Headers de seguridad con Helmet
- CORS configurado correctamente

## 🧪 Testing

```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

## 🚀 Despliegue

### Backend (Heroku/Railway/DigitalOcean)
1. Configurar variables de entorno en producción
2. Conectar a MongoDB Atlas
3. Desplegar con `npm start`

### Frontend (Vercel/Netlify)
1. Configurar `REACT_APP_API_URL` con la URL de producción
2. Build: `npm run build`
3. Desplegar la carpeta `build`

## 📝 Próximos Pasos

1. **Implementar catálogo de historias**
2. **Integrar IA para personalización**
3. **Sistema de evaluación y quizzes**
4. **Gamificación y badges**
5. **Comunidad y foros**
6. **Panel de administración**

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 👨‍💻 Autor

**Juan Pablo Migani**
- Plataforma educativa basada en historias reales
- Aprendizaje personalizado con IA

---

¡Gracias por usar nuestra plataforma educativa! 🎓✨
