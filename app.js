/* ==========================================================
   PokéCartas — app.js
   Obtiene 6 Pokémon aleatorios de la PokeAPI y los renderiza
   como cartas coloreadas según su tipo, con mecánica shiny.
   ========================================================== */

// ─── Constantes ──────────────────────────────────────────────────────────────

/** Número de cartas que se muestran simultáneamente */
const CARD_COUNT = 6;

/**
 * Rango de IDs válidos de Pokémon (Gen I – Gen IX).
 * Se excluyen los IDs de formas alternativas (10000+).
 */
const POKEMON_ID_MIN = 1;
const POKEMON_ID_MAX = 1010;

/** Probabilidad de carta shiny: 1 entre 256 (igual que Gen II–V in-game) */
const SHINY_ODDS = 256;

/** URL base de la PokeAPI */
const API_BASE = 'https://pokeapi.co/api/v2';

/**
 * Colores asociados a cada tipo de Pokémon.
 * Se usan como gradientes de fondo en las cartas.
 */
const TYPE_COLORS = {
  normal:   '#A8A878',
  fire:     '#F08030',
  water:    '#6890F0',
  electric: '#F8D030',
  grass:    '#78C850',
  ice:      '#98D8D8',
  fighting: '#C03028',
  poison:   '#A040A0',
  ground:   '#E0C068',
  flying:   '#A890F0',
  psychic:  '#F85888',
  bug:      '#A8B820',
  rock:     '#B8A038',
  ghost:    '#705898',
  dragon:   '#7038F8',
  dark:     '#705848',
  steel:    '#B8B8D0',
  fairy:    '#EE99AC',
};

// ─── Estado global ────────────────────────────────────────────────────────────

/** true cuando el checkbox "Forzar Shiny" está marcado */
let forceShiny = false;

// ─── Utilidades ──────────────────────────────────────────────────────────────

/**
 * Devuelve `count` enteros únicos aleatorios en el rango [min, max].
 */
function getRandomUniqueIds(min, max, count) {
  const ids = new Set();
  while (ids.size < count) {
    ids.add(Math.floor(Math.random() * (max - min + 1)) + min);
  }
  return [...ids];
}

/**
 * Decide si una carta es shiny.
 * Si `forceShiny` está activo siempre devuelve true;
 * en caso contrario tira una moneda de 1/SHINY_ODDS.
 */
function rollShiny() {
  if (forceShiny) return true;
  return Math.floor(Math.random() * SHINY_ODDS) === 0;
}

/**
 * Capitaliza la primera letra de una cadena.
 * Útil para mostrar nombres de habilidades y tipos.
 */
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// ─── API ──────────────────────────────────────────────────────────────────────

/**
 * Obtiene los datos de un Pokémon desde la PokeAPI.
 * Extrae únicamente los campos necesarios para la carta.
 *
 * @param {number} id - ID numérico del Pokémon
 * @returns {Promise<Object>} Datos normalizados del Pokémon
 */
async function fetchPokemon(id) {
  const response = await fetch(`${API_BASE}/pokemon/${id}`);
  if (!response.ok) throw new Error(`Error al obtener Pokémon #${id}`);
  const data = await response.json();

  // Extraer HP de la lista de stats
  const hpStat = data.stats.find(s => s.stat.name === 'hp');
  const hp = hpStat ? hpStat.base_stat : 0;

  // Tomar entre 1 y 3 habilidades (sin duplicados ni formas ocultas agrupadas)
  const abilities = data.abilities
    .slice(0, 3)
    .map(a => a.ability.name.replace('-', ' '));

  // Tipos (máximo 2)
  const types = data.types.map(t => t.type.name);

  return {
    id:          data.id,
    name:        data.name,
    hp,
    types,
    abilities,
    spriteNormal: data.sprites.front_default,
    spriteShiny:  data.sprites.front_shiny,
  };
}

// ─── Renderizado ──────────────────────────────────────────────────────────────

/**
 * Inserta `CARD_COUNT` esqueletos de carga en el contenedor.
 * Se usan mientras se realizan las peticiones a la API.
 */
function renderSkeletons(container) {
  container.innerHTML = '';
  for (let i = 0; i < CARD_COUNT; i++) {
    container.insertAdjacentHTML('beforeend', `
      <article class="pokemon-card loading" aria-busy="true" aria-label="Cargando Pokémon">
        <div class="skeleton skeleton-id"></div>
        <div class="skeleton skeleton-name"></div>
        <div class="skeleton skeleton-img"></div>
        <div style="display:flex;gap:.4rem">
          <div class="skeleton skeleton-type"></div>
          <div class="skeleton skeleton-type"></div>
        </div>
        <div class="card-divider"></div>
        <div class="skeleton skeleton-stat"></div>
        <div style="display:flex;gap:.3rem;margin-top:.3rem">
          <div class="skeleton skeleton-ab"></div>
          <div class="skeleton skeleton-ab"></div>
        </div>
      </article>
    `);
  }
}

/**
 * Crea y devuelve el elemento DOM de una carta Pokémon.
 *
 * @param {Object}  pokemon  - Datos normalizados del Pokémon
 * @param {boolean} isShiny  - Si la carta debe mostrarse en versión shiny
 * @returns {HTMLElement}
 */
function createCard(pokemon, isShiny) {
  const card = document.createElement('article');
  card.className = 'pokemon-card' + (isShiny ? ' shiny' : '');
  card.setAttribute('aria-label', `${capitalize(pokemon.name)}, #${pokemon.id}`);

  // Colores de tipo para el gradiente de fondo
  const color1 = TYPE_COLORS[pokemon.types[0]] ?? '#888';
  const color2 = TYPE_COLORS[pokemon.types[1]] ?? color1;
  card.style.setProperty('--type-color-1', color1);
  card.style.setProperty('--type-color-2', color2);

  // Sprite: shiny si corresponde, con fallback al normal
  const sprite = (isShiny && pokemon.spriteShiny) ? pokemon.spriteShiny : pokemon.spriteNormal;
  const spriteAlt = `Sprite de ${capitalize(pokemon.name)}${isShiny ? ' (shiny)' : ''}`;

  // Barra de HP: max stat base es 255 (Blissey), usamos eso como referencia
  const hpPercent = Math.round((pokemon.hp / 255) * 100);

  // Badges de tipo
  const typesBadges = pokemon.types
    .map(t => `<span class="type-badge">${capitalize(t)}</span>`)
    .join('');

  // Badges de habilidades
  const abilitiesBadges = pokemon.abilities
    .map(a => `<span class="ability-badge">${capitalize(a)}</span>`)
    .join('');

  card.innerHTML = `
    ${isShiny ? '<span class="shiny-badge" title="¡Shiny!">✨</span>' : ''}

    <span class="card-id">#${String(pokemon.id).padStart(4, '0')}</span>
    <h2 class="card-name">${capitalize(pokemon.name)}</h2>

    <img
      class="card-sprite"
      src="${sprite}"
      alt="${spriteAlt}"
      loading="lazy"
    />

    <div class="card-types">${typesBadges}</div>

    <div class="card-divider"></div>

    <div class="card-stats">
      <div class="stat-row">
        <span class="stat-label">HP</span>
        <div class="stat-bar-bg">
          <div class="stat-bar-fill" style="width: ${hpPercent}%"></div>
        </div>
        <span class="stat-value">${pokemon.hp}</span>
      </div>
    </div>

    <div class="card-abilities">${abilitiesBadges}</div>
  `;

  return card;
}

/**
 * Orquesta todo el proceso:
 * 1. Muestra esqueletos de carga
 * 2. Pide 6 Pokémon aleatorios a la API en paralelo
 * 3. Reemplaza los esqueletos con las cartas reales
 */
async function generateCards() {
  const container = document.getElementById('cards-container');
  const btn = document.getElementById('regenerate-btn');

  // Deshabilitar el botón mientras se carga
  btn.disabled = true;

  // Mostrar esqueletos de carga de inmediato
  renderSkeletons(container);

  try {
    const ids = getRandomUniqueIds(POKEMON_ID_MIN, POKEMON_ID_MAX, CARD_COUNT);

    // Fetch en paralelo para mayor velocidad
    const pokemonList = await Promise.all(ids.map(id => fetchPokemon(id)));

    // Limpiar esqueletos y renderizar cartas reales
    container.innerHTML = '';
    for (const pokemon of pokemonList) {
      const isShiny = rollShiny();
      container.appendChild(createCard(pokemon, isShiny));
    }
  } catch (error) {
    container.innerHTML = `
      <p style="grid-column:1/-1;text-align:center;color:#ff6b6b;font-weight:700;">
        ⚠️ Error al cargar los Pokémon. Comprueba tu conexión e inténtalo de nuevo.
      </p>`;
    console.error('[PokéCartas]', error);
  } finally {
    btn.disabled = false;
  }
}

// ─── Inicialización ───────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  const btn           = document.getElementById('regenerate-btn');
  const forceShinyChk = document.getElementById('force-shiny');

  // Sincronizar estado del checkbox con la variable global
  forceShinyChk.addEventListener('change', () => {
    forceShiny = forceShinyChk.checked;
  });

  // Botón regenerar
  btn.addEventListener('click', generateCards);

  // Carga inicial al abrir la página
  generateCards();
});
