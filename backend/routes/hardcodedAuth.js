const express = require('express');
const { body, validationResult } = require('express-validator');
const { generateToken, HARDCODED_USER, authenticateToken } = require('../middleware/hardcodedAuth');

const router = express.Router();

// Validaciones para login
const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Debe ser un email válido'),
  body('password')
    .notEmpty()
    .withMessage('La contraseña es requerida')
];

// POST /api/auth/login - Login de usuario (hardcodeado)
router.post('/login', loginValidation, async (req, res) => {
  try {
    // Verificar errores de validación
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Datos de entrada inválidos',
        errors: errors.array()
      });
    }

    const { email, password } = req.body;

    // Verificar credenciales hardcodeadas
    if (email === 'test@ejemplo.com' && password === '123456') {
      // Generar token
      const token = generateToken(HARDCODED_USER.id);

      // Respuesta exitosa
      res.json({
        success: true,
        message: 'Login exitoso',
        data: {
          user: HARDCODED_USER,
          token
        }
      });
    } else {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas. Usa: test@ejemplo.com / 123456'
      });
    }

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// POST /api/auth/register - Registro simulado (solo para testing)
router.post('/register', async (req, res) => {
  try {
    // Simular registro exitoso con el usuario hardcodeado
    const token = generateToken(HARDCODED_USER.id);

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente (modo testing)',
      data: {
        user: HARDCODED_USER,
        token
      }
    });

  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/auth/me - Obtener perfil del usuario autenticado
router.get('/me', authenticateToken, async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        user: req.user
      }
    });

  } catch (error) {
    console.error('Error al obtener perfil:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// PUT /api/auth/profile - Actualizar perfil del usuario (simulado)
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    // Simular actualización exitosa
    const updatedUser = {
      ...req.user,
      ...req.body,
      ultimoAcceso: new Date().toISOString()
    };

    res.json({
      success: true,
      message: 'Perfil actualizado exitosamente (modo testing)',
      data: {
        user: updatedUser
      }
    });

  } catch (error) {
    console.error('Error al actualizar perfil:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

module.exports = router;
