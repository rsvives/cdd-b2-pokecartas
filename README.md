# PokéCartas

Aplicación web que muestra 6 cartas Pokémon aleatorias con datos en tiempo real de la [PokéAPI](https://pokeapi.co/). Incluye mecánica de cartas **shiny** con probabilidad 1/256, colores dinámicos por tipo y diseño responsive.

---

## Características

- **6 cartas aleatorias** generadas de entre más de 1000 Pokémon (Gen I – Gen IX)
- **Colores por tipo**: el gradiente de cada carta se adapta al tipo del Pokémon (fuego, agua, planta…)
- **Datos por carta**: número de ID, nombre, HP con barra de progreso, tipos, sprite oficial y hasta 3 habilidades
- **Mecánica shiny**: probabilidad real de 1/256 de que una carta aparezca en versión shiny (sprite alternativo + borde dorado animado)
- **Forzar shiny**: checkbox para activar el modo shiny en todas las cartas, útil para demostración
- **Estados de carga**: skeletons animados mientras se obtienen los datos de la API
- **Responsive**: 3 columnas en escritorio, 2 en tablet, 1 en móvil

---

## Tecnologías

| Capa       | Tecnología                        |
|------------|-----------------------------------|
| Estructura | HTML5 semántico                   |
| Estilos    | CSS3 (custom properties, grid, animaciones) |
| Lógica     | JavaScript ES2022 (vanilla, sin dependencias) |
| Datos      | [PokéAPI](https://pokeapi.co/) — API REST pública |
| Fuentes    | Google Fonts: *Press Start 2P*, *Roboto* |

---

## Ejecución en local

No se necesita ningún bundler ni servidor Node. Solo un navegador moderno.

### Opción 1 — Abrir directamente

```bash
# Clona el repositorio
git clone <url-del-repo>
cd cdd-b2-pokecartas

# Abre el archivo en tu navegador
open index.html          # macOS
xdg-open index.html      # Linux
start index.html         # Windows
```

### Opción 2 — Servidor local (recomendado para evitar posibles restricciones CORS)

Con **VS Code** y la extensión [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer):
1. Abre la carpeta del proyecto en VS Code
2. Clic derecho sobre `index.html` → *Open with Live Server*

Con **Python** (si tienes Python instalado):
```bash
# Python 3
python3 -m http.server 3000
# Abre http://localhost:3000 en el navegador
```

Con **Node.js**:
```bash
npx serve .
# Abre la URL que indique la terminal
```

---

## Estructura del proyecto

```
cdd-b2-pokecartas/
├── index.html   # Estructura HTML: cabecera, grid y controles
├── style.css    # Estilos: colores por tipo, shiny, responsive, skeletons
├── app.js       # Lógica: fetch a PokeAPI, mecánica shiny, renderizado
└── README.md
```

---

## Cómo funciona la mecánica shiny

Cada carta tira un número aleatorio entre 0 y 255 en el momento de generarse. Si el resultado es 0 (probabilidad exacta de 1/256, igual que en los juegos Gen II–V), la carta se marca como shiny:

- Se usa el **sprite shiny** (`front_shiny`) en lugar del normal
- La carta recibe un **borde dorado con animación pulsante**
- Aparece un **badge ✨** giratorio en la esquina superior derecha

El checkbox **✨ Forzar Shiny** de la cabecera omite la tirada y fuerza que todas las cartas sean shiny, lo que permite comprobar los estilos sin esperar a que la suerte lo permita.

---

## Capturas

> Abre `index.html` en el navegador para ver la aplicación en acción.

---

## Créditos

- Datos e imágenes: [PokéAPI](https://pokeapi.co/) — API gratuita y open source
- Fuente pixelada: [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) vía Google Fonts
