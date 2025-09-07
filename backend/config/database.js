const mongoose = require('mongoose');

// Configuración de MongoDB
const connectDB = async () => {
  try {
    // URI de MongoDB Atlas (gratuito para desarrollo)
    const mongoUri = process.env.MONGODB_URI || 'mongodb+srv://demo:demo123@cluster0.mongodb.net/plataforma-educativa?retryWrites=true&w=majority';
    
    const conn = await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log(`✅ MongoDB conectado: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error('❌ Error conectando a MongoDB:', error.message);
    
    // Para desarrollo, continuar sin base de datos
    if (process.env.NODE_ENV === 'development') {
      console.log('⚠️  Continuando en modo desarrollo sin base de datos...');
      return null;
    }
    
    process.exit(1);
  }
};

// Función para verificar conexión
const checkConnection = () => {
  return mongoose.connection.readyState === 1;
};

// Función para cerrar conexión
const closeConnection = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    console.log('🔌 Conexión a MongoDB cerrada');
  }
};

module.exports = {
  connectDB,
  checkConnection,
  closeConnection
};
