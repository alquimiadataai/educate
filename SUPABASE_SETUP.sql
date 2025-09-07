-- 🗄️ Script SQL para crear las tablas en Supabase
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase

-- 1. Tabla de usuarios
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  edad INTEGER NOT NULL CHECK (edad >= 13 AND edad <= 100),
  intereses TEXT[] DEFAULT '{}',
  nivel_educativo TEXT DEFAULT 'secundario' CHECK (nivel_educativo IN ('secundario', 'universitario', 'profesional', 'posgrado')),
  avatar TEXT DEFAULT '',
  fecha_registro TIMESTAMPTZ DEFAULT NOW(),
  ultimo_acceso TIMESTAMPTZ DEFAULT NOW(),
  progreso_total_historias INTEGER DEFAULT 0,
  progreso_historias_completadas INTEGER DEFAULT 0,
  progreso_puntuacion_promedio INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabla de historias
CREATE TABLE IF NOT EXISTS historias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo TEXT NOT NULL,
  descripcion TEXT NOT NULL,
  contenido TEXT NOT NULL,
  categoria TEXT NOT NULL,
  dificultad TEXT NOT NULL CHECK (dificultad IN ('Fácil', 'Intermedio', 'Avanzado')),
  tiempo_estimado INTEGER NOT NULL, -- en minutos
  imagen_url TEXT DEFAULT '',
  video_url TEXT DEFAULT '',
  autor TEXT DEFAULT 'Sistema',
  tags TEXT[] DEFAULT '{}',
  activa BOOLEAN DEFAULT true,
  orden INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabla de historias completadas
CREATE TABLE IF NOT EXISTS historias_completadas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  story_id UUID NOT NULL REFERENCES historias(id) ON DELETE CASCADE,
  fecha_completado TIMESTAMPTZ DEFAULT NOW(),
  puntuacion INTEGER CHECK (puntuacion >= 0 AND puntuacion <= 100),
  tiempo_dedicado INTEGER DEFAULT 0, -- en minutos
  respuestas_correctas INTEGER DEFAULT 0,
  total_preguntas INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Tabla de preguntas/quiz
CREATE TABLE IF NOT EXISTS preguntas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  historia_id UUID NOT NULL REFERENCES historias(id) ON DELETE CASCADE,
  pregunta TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('opcion_multiple', 'verdadero_falso', 'texto_libre')),
  opciones JSONB DEFAULT '[]', -- Para opciones múltiples
  respuesta_correcta TEXT NOT NULL,
  explicacion TEXT DEFAULT '',
  puntos INTEGER DEFAULT 1,
  orden INTEGER DEFAULT 0,
  activa BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Tabla de respuestas de usuarios
CREATE TABLE IF NOT EXISTS respuestas_usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  pregunta_id UUID NOT NULL REFERENCES preguntas(id) ON DELETE CASCADE,
  respuesta TEXT NOT NULL,
  es_correcta BOOLEAN NOT NULL,
  puntos_obtenidos INTEGER DEFAULT 0,
  fecha_respuesta TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Tabla de badges/logros
CREATE TABLE IF NOT EXISTS badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL,
  descripcion TEXT NOT NULL,
  icono TEXT NOT NULL,
  color TEXT DEFAULT '#3B82F6',
  criterio TEXT NOT NULL, -- JSON con criterios para obtener el badge
  activo BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Tabla de badges obtenidos por usuarios
CREATE TABLE IF NOT EXISTS user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge_id UUID NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  fecha_obtenido TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, badge_id)
);

-- Índices para optimizar consultas
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_intereses ON users USING GIN(intereses);
CREATE INDEX IF NOT EXISTS idx_historias_categoria ON historias(categoria);
CREATE INDEX IF NOT EXISTS idx_historias_dificultad ON historias(dificultad);
CREATE INDEX IF NOT EXISTS idx_historias_completadas_user_id ON historias_completadas(user_id);
CREATE INDEX IF NOT EXISTS idx_historias_completadas_story_id ON historias_completadas(story_id);
CREATE INDEX IF NOT EXISTS idx_preguntas_historia_id ON preguntas(historia_id);
CREATE INDEX IF NOT EXISTS idx_respuestas_user_id ON respuestas_usuarios(user_id);
CREATE INDEX IF NOT EXISTS idx_respuestas_pregunta_id ON respuestas_usuarios(pregunta_id);

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para actualizar updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_historias_updated_at BEFORE UPDATE ON historias
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_preguntas_updated_at BEFORE UPDATE ON preguntas
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insertar datos de ejemplo
INSERT INTO historias (titulo, descripcion, contenido, categoria, dificultad, tiempo_estimado, tags) VALUES
(
  'La Crisis del 2008: Una Historia Real',
  'Aprende sobre la crisis financiera mundial a través de la historia de una familia que perdió su hogar.',
  'En 2008, el mundo enfrentó una de las crisis financieras más devastadoras de la historia moderna. Esta historia te llevará a través de los eventos que llevaron a la crisis, desde las hipotecas subprime hasta el colapso de Lehman Brothers, todo contado a través de la experiencia real de la familia Johnson...',
  'economia',
  'Intermedio',
  15,
  ARRAY['crisis', 'finanzas', 'historia', 'economia']
),
(
  'El Nacimiento de Apple: Steve Jobs',
  'Descubre cómo Steve Jobs revolucionó la tecnología con historias reales de los primeros días de Apple.',
  'En un garaje en Cupertino, California, dos jóvenes visionarios comenzaron una revolución que cambiaría el mundo para siempre. Esta es la historia de cómo Steve Jobs y Steve Wozniak crearon Apple Computer y transformaron la industria tecnológica...',
  'tecnologia',
  'Fácil',
  12,
  ARRAY['tecnologia', 'emprendimiento', 'innovacion', 'apple']
),
(
  'Marketing Digital: El Caso de Netflix',
  'Analiza cómo Netflix cambió la industria del entretenimiento con estrategias de marketing innovadoras.',
  'Netflix comenzó como un servicio de alquiler de DVDs por correo y se convirtió en el gigante del streaming que conocemos hoy. Esta historia explora las decisiones estratégicas de marketing que llevaron a Netflix a dominar el mercado del entretenimiento...',
  'marketing',
  'Avanzado',
  20,
  ARRAY['marketing', 'streaming', 'estrategia', 'netflix']
);

-- Insertar badges de ejemplo
INSERT INTO badges (nombre, descripcion, icono, color, criterio) VALUES
('Primer Paso', 'Completa tu primera historia', '🎯', '#10B981', '{"historias_completadas": 1}'),
('Estudiante Dedicado', 'Completa 5 historias', '📚', '#3B82F6', '{"historias_completadas": 5}'),
('Experto en Economía', 'Completa 3 historias de economía', '💰', '#F59E0B', '{"categoria": "economia", "historias_completadas": 3}'),
('Tecnólogo', 'Completa 3 historias de tecnología', '💻', '#8B5CF6', '{"categoria": "tecnologia", "historias_completadas": 3}'),
('Marketing Master', 'Completa 3 historias de marketing', '📈', '#EF4444', '{"categoria": "marketing", "historias_completadas": 3}'),
('Perfeccionista', 'Obtén 100% en 5 historias', '🏆', '#F97316', '{"puntuacion_perfecta": 5}');

-- Habilitar Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE historias_completadas ENABLE ROW LEVEL SECURITY;
ALTER TABLE respuestas_usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

-- Políticas de seguridad básicas
-- Los usuarios solo pueden ver y modificar sus propios datos
CREATE POLICY "Users can view own profile" ON users
    FOR SELECT USING (auth.uid()::text = id::text);

CREATE POLICY "Users can update own profile" ON users
    FOR UPDATE USING (auth.uid()::text = id::text);

CREATE POLICY "Users can view own completed stories" ON historias_completadas
    FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can insert own completed stories" ON historias_completadas
    FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can view own answers" ON respuestas_usuarios
    FOR SELECT USING (auth.uid()::text = user_id::text);

CREATE POLICY "Users can insert own answers" ON respuestas_usuarios
    FOR INSERT WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "Users can view own badges" ON user_badges
    FOR SELECT USING (auth.uid()::text = user_id::text);

-- Las historias y preguntas son públicas para lectura
CREATE POLICY "Stories are viewable by everyone" ON historias
    FOR SELECT USING (true);

CREATE POLICY "Questions are viewable by everyone" ON preguntas
    FOR SELECT USING (true);

CREATE POLICY "Badges are viewable by everyone" ON badges
    FOR SELECT USING (true);

-- Mensaje de confirmación
SELECT '✅ Tablas de Supabase creadas exitosamente!' as mensaje;
