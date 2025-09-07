const { supabase } = require('../config/supabase');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

class UserSupabase {
  constructor(data) {
    this.id = data.id || uuidv4();
    this.nombre = data.nombre;
    this.email = data.email;
    this.password = data.password;
    this.edad = data.edad;
    this.intereses = data.intereses || [];
    this.nivelEducativo = data.nivelEducativo || 'secundario';
    this.avatar = data.avatar || '';
    this.fechaRegistro = data.fechaRegistro || new Date().toISOString();
    this.ultimoAcceso = data.ultimoAcceso || new Date().toISOString();
    this.progresoTotalHistorias = data.progresoTotalHistorias || 0;
    this.progresoHistoriasCompletadas = data.progresoHistoriasCompletadas || 0;
    this.progresoPuntuacionPromedio = data.progresoPuntuacionPromedio || 0;
  }

  // Crear nuevo usuario
  static async create(userData) {
    try {
      // Encriptar contraseña
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(userData.password, saltRounds);

      const newUser = {
        id: uuidv4(),
        nombre: userData.nombre,
        email: userData.email.toLowerCase().trim(),
        password: hashedPassword,
        edad: userData.edad,
        intereses: userData.intereses || [],
        nivelEducativo: userData.nivelEducativo || 'secundario',
        avatar: userData.avatar || '',
        fechaRegistro: new Date().toISOString(),
        ultimoAcceso: new Date().toISOString(),
        progresoTotalHistorias: 0,
        progresoHistoriasCompletadas: 0,
        progresoPuntuacionPromedio: 0
      };

      const { data, error } = await supabase
        .from('users')
        .insert([newUser])
        .select()
        .single();

      if (error) {
        throw new Error(`Error creando usuario: ${error.message}`);
      }

      // No devolver la contraseña
      delete data.password;
      return new UserSupabase(data);
    } catch (error) {
      throw new Error(`Error en create: ${error.message}`);
    }
  }

  // Buscar usuario por email
  static async findByEmail(email) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email.toLowerCase().trim())
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null; // Usuario no encontrado
        }
        throw new Error(`Error buscando usuario: ${error.message}`);
      }

      return new UserSupabase(data);
    } catch (error) {
      throw new Error(`Error en findByEmail: ${error.message}`);
    }
  }

  // Buscar usuario por ID
  static async findById(id) {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          return null; // Usuario no encontrado
        }
        throw new Error(`Error buscando usuario: ${error.message}`);
      }

      // No devolver la contraseña
      delete data.password;
      return new UserSupabase(data);
    } catch (error) {
      throw new Error(`Error en findById: ${error.message}`);
    }
  }

  // Comparar contraseña
  async comparePassword(candidatePassword) {
    try {
      // Obtener la contraseña hasheada de la base de datos
      const { data, error } = await supabase
        .from('users')
        .select('password')
        .eq('id', this.id)
        .single();

      if (error) {
        throw new Error(`Error obteniendo contraseña: ${error.message}`);
      }

      return await bcrypt.compare(candidatePassword, data.password);
    } catch (error) {
      throw new Error(`Error en comparePassword: ${error.message}`);
    }
  }

  // Actualizar último acceso
  async updateLastAccess() {
    try {
      const { data, error } = await supabase
        .from('users')
        .update({ ultimoAcceso: new Date().toISOString() })
        .eq('id', this.id)
        .select()
        .single();

      if (error) {
        throw new Error(`Error actualizando último acceso: ${error.message}`);
      }

      this.ultimoAcceso = data.ultimoAcceso;
      return this;
    } catch (error) {
      throw new Error(`Error en updateLastAccess: ${error.message}`);
    }
  }

  // Actualizar perfil
  async updateProfile(updateData) {
    try {
      const allowedFields = ['nombre', 'edad', 'intereses', 'nivelEducativo', 'avatar'];
      const filteredData = {};
      
      Object.keys(updateData).forEach(key => {
        if (allowedFields.includes(key)) {
          filteredData[key] = updateData[key];
        }
      });

      filteredData.ultimoAcceso = new Date().toISOString();

      const { data, error } = await supabase
        .from('users')
        .update(filteredData)
        .eq('id', this.id)
        .select()
        .single();

      if (error) {
        throw new Error(`Error actualizando perfil: ${error.message}`);
      }

      // Actualizar propiedades del objeto
      Object.assign(this, data);
      return this;
    } catch (error) {
      throw new Error(`Error en updateProfile: ${error.message}`);
    }
  }

  // Agregar historia completada
  async addHistoriaCompletada(historiaId, puntuacion) {
    try {
      // Insertar en historias_completadas
      const { error: insertError } = await supabase
        .from('historias_completadas')
        .insert([{
          id: uuidv4(),
          user_id: this.id,
          story_id: historiaId,
          fecha_completado: new Date().toISOString(),
          puntuacion: puntuacion
        }]);

      if (insertError) {
        throw new Error(`Error insertando historia completada: ${insertError.message}`);
      }

      // Actualizar progreso del usuario
      const { data: historiasCompletadas, error: countError } = await supabase
        .from('historias_completadas')
        .select('puntuacion')
        .eq('user_id', this.id);

      if (countError) {
        throw new Error(`Error contando historias: ${countError.message}`);
      }

      const totalHistorias = historiasCompletadas.length;
      const puntuacionPromedio = historiasCompletadas.length > 0 
        ? Math.round(historiasCompletadas.reduce((sum, h) => sum + h.puntuacion, 0) / totalHistorias)
        : 0;

      const { error: updateError } = await supabase
        .from('users')
        .update({
          progresoHistoriasCompletadas: totalHistorias,
          progresoPuntuacionPromedio: puntuacionPromedio,
          ultimoAcceso: new Date().toISOString()
        })
        .eq('id', this.id);

      if (updateError) {
        throw new Error(`Error actualizando progreso: ${updateError.message}`);
      }

      // Actualizar propiedades del objeto
      this.progresoHistoriasCompletadas = totalHistorias;
      this.progresoPuntuacionPromedio = puntuacionPromedio;
      this.ultimoAcceso = new Date().toISOString();

      return this;
    } catch (error) {
      throw new Error(`Error en addHistoriaCompletada: ${error.message}`);
    }
  }

  // Obtener historias completadas
  async getHistoriasCompletadas() {
    try {
      const { data, error } = await supabase
        .from('historias_completadas')
        .select(`
          *,
          historias (
            id,
            titulo,
            categoria,
            dificultad
          )
        `)
        .eq('user_id', this.id)
        .order('fecha_completado', { ascending: false });

      if (error) {
        throw new Error(`Error obteniendo historias completadas: ${error.message}`);
      }

      return data || [];
    } catch (error) {
      throw new Error(`Error en getHistoriasCompletadas: ${error.message}`);
    }
  }

  // Convertir a objeto plano (sin métodos)
  toJSON() {
    return {
      id: this.id,
      nombre: this.nombre,
      email: this.email,
      edad: this.edad,
      intereses: this.intereses,
      nivelEducativo: this.nivelEducativo,
      avatar: this.avatar,
      fechaRegistro: this.fechaRegistro,
      ultimoAcceso: this.ultimoAcceso,
      progreso: {
        totalHistorias: this.progresoTotalHistorias,
        historiasCompletadas: this.progresoHistoriasCompletadas,
        puntuacionPromedio: this.progresoPuntuacionPromedio
      }
    };
  }
}

module.exports = UserSupabase;
