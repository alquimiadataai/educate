const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/UserDuckDB');
const { generateToken, authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Validaciones para registro
const registerValidation = [
  body('nombre')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('El nombre debe tener entre 2 y 50 caracteres'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Debe ser un email válido'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('edad')
    .isInt({ min: 13, max: 100 })
    .withMessage('La edad debe estar entre 13 y 100 años'),
  body('intereses')
    .optional()
    .isArray()
    .withMessage('Los intereses deben ser un array'),
  body('nivelEducativo')
    .optional()
    .isIn(['secundario', 'universitario', 'profesional', 'posgrado'])
    .withMessage('Nivel educativo no válido')
];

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

// POST /api/auth/register - Registro de usuario
router.post('/register', registerValidation, async (req, res) => {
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

    const { nombre, email, password, edad, intereses, nivelEducativo } = req.body;

    // Verificar si el usuario ya existe
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Ya existe una cuenta con este email'
      });
    }

    // Crear nuevo usuario
    const newUser = new User({
      nombre,
      email,
      password,
      edad,
      intereses: intereses || [],
      nivelEducativo: nivelEducativo || 'secundario'
    });

    await newUser.save();

    // Generar token
    const token = generateToken(newUser._id);

    // Respuesta exitosa (sin incluir password)
    const userResponse = {
      id: newUser._id,
      nombre: newUser.nombre,
      email: newUser.email,
      edad: newUser.edad,
      intereses: newUser.intereses,
      nivelEducativo: newUser.nivelEducativo,
      fechaRegistro: newUser.fechaRegistro,
      progreso: newUser.progreso
    };

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      data: {
        user: userResponse,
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

// POST /api/auth/login - Login de usuario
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

    // Buscar usuario por email
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Verificar contraseña
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas'
      });
    }

    // Actualizar último acceso
    await user.updateLastAccess();

    // Generar token
    const token = generateToken(user._id);

    // Respuesta exitosa (sin incluir password)
    const userResponse = {
      id: user._id,
      nombre: user.nombre,
      email: user.email,
      edad: user.edad,
      intereses: user.intereses,
      nivelEducativo: user.nivelEducativo,
      fechaRegistro: user.fechaRegistro,
      ultimoAcceso: user.ultimoAcceso,
      progreso: user.progreso
    };

    res.json({
      success: true,
      message: 'Login exitoso',
      data: {
        user: userResponse,
        token
      }
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
});

// GET /api/auth/me - Obtener perfil del usuario autenticado
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const userResponse = {
      id: req.user._id,
      nombre: req.user.nombre,
      email: req.user.email,
      edad: req.user.edad,
      intereses: req.user.intereses,
      nivelEducativo: req.user.nivelEducativo,
      avatar: req.user.avatar,
      fechaRegistro: req.user.fechaRegistro,
      ultimoAcceso: req.user.ultimoAcceso,
      progreso: req.user.progreso
    };

    res.json({
      success: true,
      data: {
        user: userResponse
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

// PUT /api/auth/profile - Actualizar perfil del usuario
router.put('/profile', authenticateToken, [
  body('nombre')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('El nombre debe tener entre 2 y 50 caracteres'),
  body('edad')
    .optional()
    .isInt({ min: 13, max: 100 })
    .withMessage('La edad debe estar entre 13 y 100 años'),
  body('intereses')
    .optional()
    .isArray()
    .withMessage('Los intereses deben ser un array'),
  body('nivelEducativo')
    .optional()
    .isIn(['secundario', 'universitario', 'profesional', 'posgrado'])
    .withMessage('Nivel educativo no válido')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Datos de entrada inválidos',
        errors: errors.array()
      });
    }

    const { nombre, edad, intereses, nivelEducativo } = req.body;
    const updateData = {};

    if (nombre) updateData.nombre = nombre;
    if (edad) updateData.edad = edad;
    if (intereses) updateData.intereses = intereses;
    if (nivelEducativo) updateData.nivelEducativo = nivelEducativo;

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Usuario no encontrado'
      });
    }

    await user.updateProfile(updateData);
    const updatedUser = user.toJSON();

    res.json({
      success: true,
      message: 'Perfil actualizado exitosamente',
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
