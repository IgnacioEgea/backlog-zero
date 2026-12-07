# Backlog Zero

**Qué jugar de tu backlog.** Le dices cuánto tiempo tienes esta semana y qué te apetece, y te propone 3 juegos de tu propia biblioteca explicando por qué. Incluye un panel que estima cuándo terminarías tu backlog al ritmo actual.

*What to play from your backlog: tell it how much time you have and what you're in the mood for, and it picks 3 games from your own library, explaining why.*

**Demo:** https://backlog-zero-two.vercel.app

![Backlog Zero en acción](docs/demo.gif)

## Funciones

- **Biblioteca**: alta manual con autocompletado sobre un catálogo de ~150 juegos (duración de historia y completista, género y tipo de juego) o importación desde Steam. Estados: pendiente, jugando, terminado, abandonado.
- **Recomendador**: puntuación transparente según tiempo restante frente a tu tiempo semanal, encaje con lo que te apetece (corto, historia, relajado, cooperativo, competitivo, reto), juegos ya empezados y antigüedad en la biblioteca. Evita repetir género.
- **Estadísticas**: horas pendientes, "terminas tu backlog en X años", simulación por horas semanales, reparto por género, estado de la biblioteca y los juegos que más pesan.
- Español e inglés. Sin cuentas: los datos se guardan en el navegador.
- **Panel privado de métricas** (`/#admin`): sesiones, tiempo activo, tasa de interacción, embudo, funciones más usadas, origen, dispositivo, idioma y hora del día, con comparación frente al periodo anterior. Se puede ver con datos de ejemplo sin clave.

## Stack

Vite · React · TypeScript · Tailwind CSS · Recharts · Vercel Functions (`api/steam.ts`).

## Desarrollo

```bash
npm install
npm run dev
npm test   # lógica del recomendador y de las estadísticas
```

Para la importación de Steam, define `STEAM_API_KEY` (https://steamcommunity.com/dev/apikey) en las variables de entorno de Vercel. Sin ella, la web funciona igual y el diálogo de Steam lo indica.

### Métricas de uso (opcional)

Medición propia y anónima: sin cookies, sin IPs ni identificadores. El navegador envía eventos a `api/track.ts`, que solo suma contadores por día en Upstash Redis; `api/metrics.ts` los devuelve al panel `/#admin` con la clave `ADMIN_KEY`. Se respeta Do Not Track / Global Privacy Control, y el dueño puede excluir su navegador desde el panel. Las visitas generales se miden además con Vercel Web Analytics.

Variables de entorno en Vercel:

- `KV_REST_API_URL` y `KV_REST_API_TOKEN` (las crea la integración de Upstash Redis del Marketplace de Vercel)
- `ADMIN_KEY`: clave larga y aleatoria para entrar al panel

Sin ellas, la web funciona igual y no se mide nada.

## Notas sobre los datos

Las duraciones son estimaciones aproximadas basadas en medias públicas de la comunidad y se pueden editar en cada juego. Las portadas se sirven desde el CDN de Steam.
