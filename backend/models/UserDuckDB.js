const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const sqlite = require('../config/sqlite');

class User {
  constructor(data) {
    this.id = data.id || uuidv4();
    this.nombre = data.nombre;
    this.email = data.email;
    this.password = data.password;
    this.edad = data.edad;
    this.intereses = data.intereses || [];
    this.nivelEducativo = data.nivelEducativo || 'secundario';
    this.avatar = data.avatar || '';
    this.fechaRegistro = data.fechaRegistro || new Date();
    this.ultimoAcceso = data.ultimoAcceso || new Date();
    this.progreso = {
      totalHistorias: data.progreso_total_historias || 0,
      historiasCompletadas: data.progreso_historias_completadas || 0,
      puntuacionPromedio: data.progreso_puntuacion_promedio || 0
    };
  }

  // Encriptar contraseña
  async hashPassword() {
    if (this.password) {
      const salt = await bcrypt.genSalt(12);
      this.password = await bcrypt.hash(this.password, salt);
    }
  }

  // Comparar contraseña
  async comparePassword(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
  }

  // Guardar usuario
  async save() {
    try {
      await this.hashPassword();
      
      const query = `
        INSERT INTO users (
          id, nombre, email, password, edad, intereses, nivel_educativo, 
          avatar, fecha_registro, ultimo_acceso, progreso_total_historias, 
          progreso_historias_completadas, progreso_puntuacion_promedio
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;
      
      const params = [
        this.id,
        this.nombre,
        this.email,
        this.password,
        this.edad,
        JSON.stringify(this.intereses),
        this.nivelEducativo,
        this.avatar,
        this.fechaRegistro,
        this.ultimoAcceso,
        this.progreso.totalHistorias,
        this.progreso.historiasCompletadas,
        this.progreso.puntuacionPromedio
      ];

      await sqlite.run(query, params);
      return this;
    } catch (error) {
      throw error;
    }
  }

  // Buscar por email
  static async findByEmail(email) {
    try {
      const query = 'SELECT * FROM users WHERE email = ?';
      const userData = await sqlite.get(query, [email]);
      
      if (!userData) return null;
      
      return new User({
        ...userData,
        intereses: JSON.parse(userData.intereses || '[]')
      });
    } catch (error) {
      throw error;
    }
  }

  // Buscar por ID
  static async findById(id) {
    try {
      const query = 'SELECT * FROM users WHERE id = ?';
      const userData = await sqlite.get(query, [id]);
      
      if (!userData) return null;
      
      return new User({
        ...userData,
        intereses: JSON.parse(userData.intereses || '[]')
      });
    } catch (error) {
      throw error;
    }
  }

  // Actualizar último acceso
  async updateLastAccess() {
    try {
      this.ultimoAcceso = new Date();
      const query = 'UPDATE users SET ultimo_acceso = ? WHERE id = ?';
      await sqlite.run(query, [this.ultimoAcceso, this.id]);
      return this;
    } catch (error) {
      throw error;
    }
  }

  // Actualizar perfil
  async updateProfile(updateData) {
    try {
      const allowedFields = ['nombre', 'edad', 'intereses', 'nivelEducativo'];
      const updates = [];
      const params = [];

      for (const [key, value] of Object.entries(updateData)) {
        if (allowedFields.includes(key) && value !== undefined) {
          updates.push(`${key === 'intereses' ? 'intereses' : key} = ?`);
          params.push(key === 'intereses' ? JSON.stringify(value) : value);
        }
      }

      if (updates.length === 0) return this;

      params.push(this.id);
      const query = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`;
      await sqlite.run(query, params);

      // Actualizar propiedades del objeto
      Object.assign(this, updateData);
      return this;
    } catch (error) {
      throw error;
    }
  }

  // Agregar historia completada
  async addHistoriaCompletada(historiaId, puntuacion) {
    try {
      const query = `
        INSERT INTO historias_completadas (id, user_id, historia_id, puntuacion)
        VALUES (?, ?, ?, ?)
      `;
      await sqlite.run(query, [uuidv4(), this.id, historiaId, puntuacion]);

      // Actualizar progreso
      this.progreso.historiasCompletadas += 1;
      
      // Calcular nueva puntuación promedio
      const avgQuery = `
        SELECT AVG(puntuacion) as promedio 
        FROM historias_completadas 
        WHERE user_id = ?
      `;
      const result = await sqlite.get(avgQuery, [this.id]);
      this.progreso.puntuacionPromedio = Math.round(result.promedio || 0);

      // Actualizar en base de datos
      const updateQuery = `
        UPDATE users 
        SET progreso_historias_completadas = ?, progreso_puntuacion_promedio = ?
        WHERE id = ?
      `;
      await sqlite.run(updateQuery, [
        this.progreso.historiasCompletadas,
        this.progreso.puntuacionPromedio,
        this.id
      ]);

      return this;
    } catch (error) {
      throw error;
    }
  }

  // Obtener historias completadas
  async getHistoriasCompletadas() {
    try {
      const query = `
        SELECT hc.*, h.titulo, h.categoria, h.dificultad
        FROM historias_completadas hc
        JOIN historias h ON hc.historia_id = h.id
        WHERE hc.user_id = ?
        ORDER BY hc.fecha_completada DESC
      `;
      return await sqlite.all(query, [this.id]);
    } catch (error) {
      throw error;
    }
  }

  // Convertir a objeto plano (sin password)
  toJSON() {
    const { password, ...userWithoutPassword } = this;
    return userWithoutPassword;
  }

  // Obtener todas las historias disponibles
  static async getAllHistorias() {
    try {
      const query = 'SELECT * FROM historias WHERE activa = true ORDER BY fecha_creacion DESC';
      return await sqlite.all(query);
    } catch (error) {
      throw error;
    }
  }

  // Buscar historias por categoría
  static async getHistoriasByCategory(categoria) {
    try {
      const query = 'SELECT * FROM historias WHERE categoria = ? AND activa = true ORDER BY fecha_creacion DESC';
      return await sqlite.all(query, [categoria]);
    } catch (error) {
      throw error;
    }
  }
}

module.exports = User;
