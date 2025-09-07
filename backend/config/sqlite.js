const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

class SQLiteConnection {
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
      const dbPath = path.join(dataDir, 'plataforma_educativa.db');
      
      // Conectar a SQLite
      this.db = new Database(dbPath);
      this.isConnected = true;
      
      console.log(`✅ SQLite conectado: ${dbPath}`);
      
      // Inicializar tablas
      await this.initializeTables();
      
      return this.db;
    } catch (error) {
      console.error('❌ Error conectando a SQLite:', error.message);
      throw error;
    }
  }

  async initializeTables() {
    try {
      // Crear tabla de usuarios
      this.db.exec(`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          nombre TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          edad INTEGER NOT NULL,
          intereses TEXT,
          nivel_educativo TEXT DEFAULT 'secundario',
          avatar TEXT DEFAULT '',
          fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
          ultimo_acceso DATETIME DEFAULT CURRENT_TIMESTAMP,
          progreso_total_historias INTEGER DEFAULT 0,
          progreso_historias_completadas INTEGER DEFAULT 0,
          progreso_puntuacion_promedio INTEGER DEFAULT 0
        )
      `);

      // Crear tabla de historias completadas
      this.db.exec(`
        CREATE TABLE IF NOT EXISTS historias_completadas (
          id TEXT PRIMARY KEY,
          user_id TEXT NOT NULL,
          historia_id TEXT NOT NULL,
          fecha_completada DATETIME DEFAULT CURRENT_TIMESTAMP,
          puntuacion INTEGER DEFAULT 0,
          FOREIGN KEY (user_id) REFERENCES users(id)
        )
      `);

      // Crear tabla de historias
      this.db.exec(`
        CREATE TABLE IF NOT EXISTS historias (
          id TEXT PRIMARY KEY,
          titulo TEXT NOT NULL,
          descripcion TEXT,
          categoria TEXT NOT NULL,
          dificultad TEXT NOT NULL,
          tiempo_estimado TEXT,
          contenido TEXT,
          fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
          activa BOOLEAN DEFAULT 1
        )
      `);

      // Insertar algunas historias de ejemplo
      await this.insertSampleStories();

      console.log('✅ Tablas de SQLite inicializadas correctamente');
    } catch (error) {
      console.error('❌ Error inicializando tablas:', error.message);
      throw error;
    }
  }

  async insertSampleStories() {
    try {
      // Verificar si ya hay historias
      const count = this.db.prepare('SELECT COUNT(*) as count FROM historias').get();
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

      const insertStmt = this.db.prepare(`
        INSERT INTO historias (id, titulo, descripcion, categoria, dificultad, tiempo_estimado, contenido)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      for (const story of sampleStories) {
        insertStmt.run(story.id, story.titulo, story.descripcion, story.categoria, story.dificultad, story.tiempo_estimado, story.contenido);
      }

      console.log('✅ Historias de ejemplo insertadas');
    } catch (error) {
      console.error('❌ Error insertando historias de ejemplo:', error.message);
    }
  }

  run(query, params = []) {
    try {
      const stmt = this.db.prepare(query);
      return stmt.run(params);
    } catch (error) {
      throw error;
    }
  }

  get(query, params = []) {
    try {
      const stmt = this.db.prepare(query);
      return stmt.get(params);
    } catch (error) {
      throw error;
    }
  }

  all(query, params = []) {
    try {
      const stmt = this.db.prepare(query);
      return stmt.all(params);
    } catch (error) {
      throw error;
    }
  }

  close() {
    if (this.db && this.isConnected) {
      this.db.close();
      console.log('🔌 Conexión a SQLite cerrada');
      this.isConnected = false;
    }
  }

  isReady() {
    return this.isConnected && this.db;
  }
}

// Instancia singleton
const sqlite = new SQLiteConnection();

module.exports = sqlite;
