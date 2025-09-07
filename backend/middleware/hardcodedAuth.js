const jwt = require('jsonwebtoken');

// Usuario hardcodeado para testing
const HARDCODED_USER = {
  id: 'test-user-123',
  nombre: 'Juan Test',
  email: 'test@ejemplo.com',
  edad: 25,
  intereses: ['economia', 'tecnologia', 'marketing'],
  nivelEducativo: 'universitario',
  avatar: '',
  fechaRegistro: new Date().toISOString(),
  ultimoAcceso: new Date().toISOString(),
  progreso: {
    totalHistorias: 10,
    historiasCompletadas: 1,
    puntuacionPromedio: 85
  }
};

// Función para generar token JWT
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET || 'mi_jwt_secret_super_seguro_para_plataforma_educativa_2024',
    { expiresIn: '7d' }
  );
};

// Middleware para verificar token JWT
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token de acceso requerido'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'mi_jwt_secret_super_seguro_para_plataforma_educativa_2024');
    
    // Si el token es válido, asignar el usuario hardcodeado
    if (decoded.userId === HARDCODED_USER.id) {
      req.user = HARDCODED_USER;
      next();
    } else {
      return res.status(401).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Token inválido'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expirado'
      });
    }

    console.error('Error en autenticación:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
};

// Middleware opcional para verificar token (no falla si no hay token)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'mi_jwt_secret_super_seguro_para_plataforma_educativa_2024');
      if (decoded.userId === HARDCODED_USER.id) {
        req.user = HARDCODED_USER;
      }
    }
    
    next();
  } catch (error) {
    // Si hay error con el token, continuamos sin usuario autenticado
    next();
  }
};

module.exports = {
  authenticateToken,
  optionalAuth,
  generateToken,
  HARDCODED_USER
};
