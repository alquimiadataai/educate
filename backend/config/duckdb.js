const Database = require('duckdb').Database;
const path = require('path');
const fs = require('fs');

class DuckDBConnection {
  constructor() {
    this.db = null;
    this.isConnected = false;
  }

  async connect() {
    try {
      // Crear directorio de datos si no existe
      const dataDir = path.join(__dirname, '../../data');
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }

      // Ruta de la base de datos
      const dbPath = path.join(dataDir, 'plataforma_educativa.duckdb');
      
      // Conectar a DuckDB
      this.db = new Database(dbPath);
      this.isConnected = true;
      
      console.log(`✅ DuckDB conectado: ${dbPath}`);
      
      // Inicializar tablas
      await this.initializeTables();
      
      return this.db;
    } catch (error) {
      console.error('❌ Error conectando a DuckDB:', error.message);
      throw error;
    }
  }

  async initializeTables() {
    try {
      // Crear tabla de usuarios
      await this.run(`
        CREATE TABLE IF NOT EXISTS users (
          id VARCHAR PRIMARY KEY,
          nombre VARCHAR NOT NULL,
          email VARCHAR UNIQUE NOT NULL,
          password VARCHAR NOT NULL,
          edad INTEGER NOT NULL,
          intereses VARCHAR,
          nivel_educativo VARCHAR DEFAULT 'secundario',
          avatar VARCHAR DEFAULT '',
          fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          ultimo_acceso TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          progreso_total_historias INTEGER DEFAULT 0,
          progreso_historias_completadas INTEGER DEFAULT 0,
          progreso_puntuacion_promedio INTEGER DEFAULT 0
        )
      `);

      // Crear tabla de historias completadas
      await this.run(`
        CREATE TABLE IF NOT EXISTS historias_completadas (
          id VARCHAR PRIMARY KEY,
          user_id VARCHAR NOT NULL,
          historia_id VARCHAR NOT NULL,
          fecha_completada TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          puntuacion INTEGER DEFAULT 0,
          FOREIGN KEY (user_id) REFERENCES users(id)
        )
      `);

      // Crear tabla de historias
      await this.run(`
        CREATE TABLE IF NOT EXISTS historias (
          id VARCHAR PRIMARY KEY,
          titulo VARCHAR NOT NULL,
          descripcion TEXT,
          categoria VARCHAR NOT NULL,
          dificultad VARCHAR NOT NULL,
          tiempo_estimado VARCHAR,
          contenido TEXT,
          fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          activa BOOLEAN DEFAULT true
        )
      `);

      // Insertar algunas historias de ejemplo
      await this.insertSampleStories();

      console.log('✅ Tablas de DuckDB inicializadas correctamente');
    } catch (error) {
      console.error('❌ Error inicializando tablas:', error.message);
      throw error;
    }
  }

  async insertSampleStories() {
    try {
      // Verificar si ya hay historias
      const count = await this.get('SELECT COUNT(*) as count FROM historias');
      if (count.count > 0) return;

      const sampleStories = [
        {
          id: '1',
          titulo: 'La Crisis del 2008: Una Historia Real',
          descripcion: 'Aprende sobre la crisis financiera mundial a través de la historia de una familia que perdió su hogar.',
          categoria: 'economia',
          dificultad: 'Intermedio',
          tiempo_estimado: '15 min',
          contenido: 'Contenido de la historia sobre la crisis del 2008...'
        },
        {
          id: '2',
          titulo: 'El Nacimiento de Apple: Steve Jobs',
          descripcion: 'Descubre cómo Steve Jobs revolucionó la tecnología con historias reales de los primeros días de Apple.',
          categoria: 'tecnologia',
          dificultad: 'Fácil',
          tiempo_estimado: '12 min',
          contenido: 'Contenido de la historia sobre Steve Jobs y Apple...'
        },
        {
          id: '3',
          titulo: 'Marketing Digital: El Caso de Netflix',
          descripcion: 'Analiza cómo Netflix cambió la industria del entretenimiento con estrategias de marketing innovadoras.',
          categoria: 'marketing',
          dificultad: 'Avanzado',
          tiempo_estimado: '20 min',
          contenido: 'Contenido de la historia sobre Netflix...'
        }
      ];

      for (const story of sampleStories) {
        await this.run(`
          INSERT INTO historias (id, titulo, descripcion, categoria, dificultad, tiempo_estimado, contenido)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [story.id, story.titulo, story.descripcion, story.categoria, story.dificultad, story.tiempo_estimado, story.contenido]);
      }

      console.log('✅ Historias de ejemplo insertadas');
    } catch (error) {
      console.error('❌ Error insertando historias de ejemplo:', error.message);
    }
  }

  async run(query, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(query, params, (err) => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }

  async get(query, params = []) {
    return new Promise((resolve, reject) => {
      this.db.get(query, params, (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  async all(query, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(query, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  async close() {
    if (this.db && this.isConnected) {
      this.db.close((err) => {
        if (err) {
          console.error('❌ Error cerrando DuckDB:', err.message);
        } else {
          console.log('🔌 Conexión a DuckDB cerrada');
          this.isConnected = false;
        }
      });
    }
  }

  isReady() {
    return this.isConnected && this.db;
  }
}

// Instancia singleton
const duckDB = new DuckDBConnection();

module.exports = duckDB;
