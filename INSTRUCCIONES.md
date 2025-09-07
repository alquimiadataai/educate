# 🚀 Instrucciones Rápidas - Plataforma Educativa

## ⚡ Inicio Rápido

### 1. Ejecutar el script de configuración
```bash
./start.sh
```

### 2. Iniciar la aplicación
```bash
npm run dev
```

### 3. Acceder a la aplicación
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000

## 🔧 Configuración Manual (si es necesario)

### Backend
```bash
cd backend
cp config.env.example .env
# Editar .env con tu configuración de MongoDB
npm install
npm start
```

### Frontend
```bash
cd frontend
cp env.example .env
npm install
npm start
```

## 🗄️ Base de Datos

### Opción 1: MongoDB Local
1. Instalar MongoDB
2. Iniciar MongoDB: `mongod`
3. Usar URI: `mongodb://localhost:27017/plataforma-educativa`

### Opción 2: MongoDB Atlas (Recomendado)
1. Crear cuenta en [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Crear cluster gratuito
3. Obtener connection string
4. Actualizar `backend/.env` con la URI

## 🎯 Funcionalidades Disponibles

### ✅ Implementado
- ✅ Registro de usuarios
- ✅ Login con JWT
- ✅ Perfil de usuario personalizado
- ✅ Dashboard con estadísticas
- ✅ Interfaz moderna y responsive
- ✅ Validaciones de seguridad

### 🔮 Próximas Funcionalidades
- 📚 Catálogo de historias reales
- 🤖 Personalización con IA
- 🎯 Sistema de evaluación
- 🏆 Gamificación y badges
- 👥 Comunidad y foros

## 🐛 Solución de Problemas

### Error de MongoDB
Si ves errores de conexión a MongoDB:
1. Verifica que MongoDB esté ejecutándose
2. O usa MongoDB Atlas (gratuito)
3. El servidor continuará funcionando para testing

### Error de Tailwind
Si hay problemas con Tailwind CSS:
```bash
cd frontend
npm install -D tailwindcss@^3.0.0 @tailwindcss/forms@^0.5.0
```

### Puerto en uso
Si el puerto 3000 o 5000 están ocupados:
- Frontend: Cambiar en `frontend/package.json`
- Backend: Cambiar en `backend/.env`

## 📞 Soporte

Si tienes problemas:
1. Revisa los logs en la consola
2. Verifica que todas las dependencias estén instaladas
3. Asegúrate de que los archivos `.env` estén configurados

## 🎉 ¡Disfruta aprendiendo!

Tu plataforma educativa está lista para crecer con historias reales y aprendizaje personalizado.
