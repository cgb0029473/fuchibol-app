# FUCHIBOL ⚽

Aplicación móvil para organizar partidos de fútbol 5 con tus amigos.

## Características

- 🔐 **Autenticación con Google** - Login fácil y rápido
- 👥 **Grupos** - Crea grupos con códigos de invitación
- 📅 **Partidos** - Agenda partidos con fecha, hora y ubicación
- ✅ **Confirmación de asistencia** - Marca si vas a asistir
- ⚽ **Campo visual** - Ve quién confirmó en un campo de fútbol 5
- 🥅 **El último al arco** - El último en confirmar es el arquero

## Stack Tecnológico

- [Expo](https://expo.dev/) (SDK 55)
- [React Native](https://reactnative.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [NativeWind](https://www.nativewind.dev/) (Tailwind CSS)
- [Supabase](https://supabase.com/) (Auth + Database + Realtime)
- [Expo Router](https://expo.github.io/router/)

## Configuración

### 1. Crear proyecto en Supabase

1. Ve a [supabase.com](https://supabase.com) y crea un nuevo proyecto
2. Ve al SQL Editor y ejecuta el script `supabase-schema.sql`
3. Copia tu URL y Anon Key desde Settings > API

### 2. Configurar Google OAuth

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Crea un nuevo proyecto o usa uno existente
3. Habilita la API de Google+ (o People API)
4. Crea credenciales OAuth 2.0:
   - Tipo: Web application
   - Authorized redirect URIs: `https://YOUR-PROJECT.supabase.co/auth/v1/callback`
5. En Supabase Dashboard > Authentication > Providers > Google:
   - Habilita Google
   - Agrega tu Client ID y Client Secret

### 3. Configurar variables de entorno

Crea un archivo `.env` basándote en `.env.example`:

```bash
cp .env.example .env
```

Edita `.env` con tus credenciales de Supabase:

```
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Instalar dependencias

```bash
npm install
```

### 5. Ejecutar la app

```bash
npx expo start
```

Escanea el código QR con:

- **iOS**: Cámara del iPhone
- **Android**: App Expo Go

## Estructura del Proyecto

```
fuchibol-app/
├── app/                    # Pantallas (Expo Router)
│   ├── (auth)/            # Autenticación
│   ├── (tabs)/            # Tabs principales
│   ├── group/             # Pantallas de grupos
│   └── match/             # Pantallas de partidos
├── components/            # Componentes reutilizables
│   ├── FootballField.tsx  # Campo de fútbol visual
│   └── ...
├── hooks/                 # React hooks personalizados
├── lib/                   # Configuración de Supabase
└── types/                 # Tipos TypeScript
```

## Flujo de Usuario

1. **Login** → Inicia sesión con Google
2. **Crear/Unirse a grupo** → Crea un grupo o únete con un código
3. **Crear partido** (admin) → Agenda un partido con fecha y hora
4. **Confirmar asistencia** → Presiona "¡VOY!" para confirmar
5. **Ver campo** → Ve las posiciones de los jugadores confirmados

## Posiciones en el Campo

El orden de confirmación determina las posiciones:

- 1° en confirmar → Delantero
- 2° y 3° → Mediocampistas
- 4° → Defensa
- 5° (último) → **Arquero** 🥅

## Desarrollo

```bash
# Iniciar servidor de desarrollo
npx expo start

# Limpiar caché
npx expo start --clear

# Construir para producción
eas build
```

## Licencia

MIT
