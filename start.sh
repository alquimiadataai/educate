#!/bin/bash

echo "🚀 Iniciando Plataforma Educativa - Historias Reales"
echo "=================================================="

# Verificar que Node.js esté instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js no está instalado. Por favor instala Node.js primero."
    exit 1
fi

# Verificar que npm esté instalado
if ! command -v npm &> /dev/null; then
    echo "❌ npm no está instalado. Por favor instala npm primero."
    exit 1
fi

echo "✅ Node.js y npm están instalados"

# Instalar dependencias si es necesario
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependencias del proyecto principal..."
    npm install
fi

if [ ! -d "backend/node_modules" ]; then
    echo "📦 Instalando dependencias del backend..."
    cd backend && npm install && cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
    echo "📦 Instalando dependencias del frontend..."
    cd frontend && npm install && cd ..
fi

echo "✅ Dependencias instaladas"

# Crear archivos de configuración si no existen
if [ ! -f "backend/.env" ]; then
    echo "⚙️  Creando archivo de configuración del backend..."
    cp backend/config.env.example backend/.env
    echo "📝 Por favor edita backend/.env con tu configuración de MongoDB"
fi

if [ ! -f "frontend/.env" ]; then
    echo "⚙️  Creando archivo de configuración del frontend..."
    cp frontend/env.example frontend/.env
fi

echo ""
echo "🎯 Para iniciar la aplicación:"
echo "   npm run dev"
echo ""
echo "🌐 URLs de acceso:"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:5000"
echo ""
echo "📚 ¡Disfruta aprendiendo con historias reales!"
