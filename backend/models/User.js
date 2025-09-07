const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true,
    minlength: [2, 'El nombre debe tener al menos 2 caracteres'],
    maxlength: [50, 'El nombre no puede exceder 50 caracteres']
  },
  email: {
    type: String,
    required: [true, 'El email es obligatorio'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Por favor ingresa un email válido']
  },
  password: {
    type: String,
    required: [true, 'La contraseña es obligatoria'],
    minlength: [6, 'La contraseña debe tener al menos 6 caracteres']
  },
  edad: {
    type: Number,
    required: [true, 'La edad es obligatoria'],
    min: [13, 'Debes tener al menos 13 años'],
    max: [100, 'Edad no válida']
  },
  intereses: [{
    type: String,
    enum: [
      'economia', 'historia', 'ciencia', 'tecnologia', 
      'marketing', 'finanzas', 'emprendimiento', 'psicologia',
      'filosofia', 'arte', 'deportes', 'viajes', 'cocina'
    ]
  }],
  nivelEducativo: {
    type: String,
    enum: ['secundario', 'universitario', 'profesional', 'posgrado'],
    default: 'secundario'
  },
  avatar: {
    type: String,
    default: ''
  },
  fechaRegistro: {
    type: Date,
    default: Date.now
  },
  ultimoAcceso: {
    type: Date,
    default: Date.now
  },
  historiasCompletadas: [{
    historiaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Historia'
    },
    fechaCompletada: {
      type: Date,
      default: Date.now
    },
    puntuacion: {
      type: Number,
      min: 0,
      max: 100
    }
  }],
  progreso: {
    totalHistorias: {
      type: Number,
      default: 0
    },
    historiasCompletadas: {
      type: Number,
      default: 0
    },
    puntuacionPromedio: {
      type: Number,
      default: 0
    }
  }
}, {
  timestamps: true
});

// Middleware para encriptar contraseña antes de guardar
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Método para comparar contraseñas
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Método para actualizar último acceso
userSchema.methods.updateLastAccess = function() {
  this.ultimoAcceso = new Date();
  return this.save();
};

// Método para agregar historia completada
userSchema.methods.addHistoriaCompletada = function(historiaId, puntuacion) {
  this.historiasCompletadas.push({
    historiaId,
    puntuacion,
    fechaCompletada: new Date()
  });
  
  // Actualizar progreso
  this.progreso.historiasCompletadas = this.historiasCompletadas.length;
  this.progreso.puntuacionPromedio = this.calculateAverageScore();
  
  return this.save();
};

// Método para calcular puntuación promedio
userSchema.methods.calculateAverageScore = function() {
  if (this.historiasCompletadas.length === 0) return 0;
  
  const totalPuntuacion = this.historiasCompletadas.reduce((sum, historia) => {
    return sum + (historia.puntuacion || 0);
  }, 0);
  
  return Math.round(totalPuntuacion / this.historiasCompletadas.length);
};

// Índices para optimizar consultas
userSchema.index({ email: 1 });
userSchema.index({ intereses: 1 });
userSchema.index({ fechaRegistro: -1 });

module.exports = mongoose.model('User', userSchema);
