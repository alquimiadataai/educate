const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// Configuración de Supabase
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Error: Faltan variables de entorno de Supabase');
  console.error('Asegúrate de configurar SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY en tu archivo .env');
  process.exit(1);
}

// Cliente de Supabase con service role key (para operaciones del servidor)
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Cliente de Supabase con anon key (para operaciones del cliente)
const supabaseAnon = createClient(supabaseUrl, process.env.SUPABASE_ANON_KEY);

// Función para verificar la conexión
const testConnection = async () => {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('count')
      .limit(1);
    
    if (error && error.code !== 'PGRST116') { // PGRST116 = tabla no existe (normal al inicio)
      throw error;
    }
    
    console.log('✅ Conexión a Supabase establecida correctamente');
    return true;
  } catch (error) {
    console.error('❌ Error conectando a Supabase:', error.message);
    return false;
  }
};

// Función para inicializar las tablas
const initializeTables = async () => {
  try {
    console.log('🔧 Inicializando tablas de Supabase...');
    
    // Las tablas se crean desde el dashboard de Supabase o con SQL
    // Aquí solo verificamos que existan
    const tables = ['users', 'historias', 'historias_completadas'];
    
    for (const table of tables) {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .limit(1);
      
      if (error && error.code === 'PGRST116') {
        console.log(`⚠️  Tabla '${table}' no existe. Créala desde el dashboard de Supabase.`);
      } else if (error) {
        console.error(`❌ Error verificando tabla '${table}':`, error.message);
      } else {
        console.log(`✅ Tabla '${table}' verificada correctamente`);
      }
    }
    
    console.log('✅ Verificación de tablas completada');
  } catch (error) {
    console.error('❌ Error inicializando tablas:', error.message);
  }
};

module.exports = {
  supabase,
  supabaseAnon,
  testConnection,
  initializeTables
};
