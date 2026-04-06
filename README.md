# 💬 Gemi — Tu amigo virtual con Gemini AI

> Proyecto desarrollado para **PF3311 – Tarea 4**.  
> Chat conversacional potenciado por la API de Google Gemini, disponible tanto en consola como con interfaz web.

---

## ✨ Características

| Característica  | Detalle                                     |
| --------------- | ------------------------------------------- |
| 🤖 Modelo       | Google Gemini Flash (gemini-flash-latest)   |
| 💻 Consola      | Chat interactivo en terminal                |
| 🌐 Web          | Interfaz gráfica moderna con Flask          |
| 🧠 Personalidad | "Gemi", un amigo casual y empático          |
| 🔒 Seguridad    | API key en `.env` — nunca en el repositorio |
| 🧪 Tests        | Suite Playwright para la interfaz web       |

---

## 🚀 Instalación rápida

### 1. Clonar el repositorio

```bash
git clone https://github.com/GabrielFallas/PF3311-tarea-4-chatgpt.git
cd PF3311-tarea-4-chatgpt
```

### 2. Crear entorno virtual e instalar dependencias

```bash
python -m venv .venv
source .venv/bin/activate          # macOS / Linux
# .venv\Scripts\activate           # Windows

pip install -r requirements.txt
```

### 3. Configurar la API key

```bash
cp .env.example .env
```

Abre `.env` y reemplaza `your_api_key_here` con tu clave de [Google AI Studio](https://aistudio.google.com/app/apikey):

```
GEMINI_API_KEY=AIza...tu_clave_aqui
```

---

## 💻 Modo consola

```bash
python chat.py
```

```
============================================================
  💬  Chat con Gemi — tu mejor amigo virtual
  Escribe 'salir' o 'exit' para terminar.
============================================================

Tú: Hola, ¿cómo estás?

Gemi: ¡Ey, qué bueno verte! Aquí andamos, sin quejas. ¿Y tú cómo has estado? 😄
```

---

## 🌐 Modo web

```bash
python app.py
```

Abre [http://localhost:5000](http://localhost:5000) en tu navegador.

La UI incluye:

- Burbujas de chat diferenciadas (usuario / Gemi)
- Indicador de escritura animado
- Botón para reiniciar la conversación
- Diseño responsivo

---

## 🧪 Tests con Playwright

### Instalar dependencias de Node

```bash
npm install
npx playwright install chromium
```

### Ejecutar los tests (requiere que `app.py` esté corriendo)

```bash
# En una terminal:
python app.py

# En otra terminal:
npx playwright test
```

La suite completa cubre **40 casos de prueba en 8 suites**:

| Suite | Casos         | Área cubierta                              |
| ----- | ------------- | ------------------------------------------ |
| 1     | TC-01 – TC-05 | Carga y estructura de la página            |
| 2     | TC-06 – TC-12 | Input: contador, Enter, vacío, foco        |
| 3     | TC-13 – TC-18 | Conversación en vivo con Gemini API        |
| 4     | TC-19 – TC-23 | Reset (header, sidebar, Ctrl+R, toast)     |
| 5     | TC-24 – TC-27 | Tema oscuro / claro (toggle, toast)        |
| 6     | TC-28 – TC-30 | Exportar a `.md` (vacío, descarga, Ctrl+E) |
| 7     | TC-31 – TC-34 | Sidebar y responsividad móvil              |
| 8     | TC-35 – TC-40 | API REST directa (GET, POST, memoria)      |

```bash
npx playwright test                 # todos los tests
npx playwright test --headed        # con ventana visible
npx playwright test --grep "Suite 3"  # solo una suite
npx playwright show-report          # reporte HTML interactivo
```

---

## 🎬 Demostración en vivo (Playwright MCP)

Sesión real ejecutada con **Playwright MCP** el 6 de abril de 2026 contra la API de Gemini en producción.  
Duración: ~2 min · Mensajes intercambiados: 6.

---

### Pregunta 1 — Presentación de Gemi

> **Usuario:** Hola Gemi! ¿Cómo te llamas y qué puedes hacer por mí?

**Gemi:**

> ¡Hola, hola! Pues me llamo Gemi, ¡un gusto saludarte por fin! 😉
>
> ¿Que qué puedo hacer por ti? Pues básicamente lo que hace un buen amigo: estar aquí para lo que necesites. Si tienes ganas de chismear sobre algo que pasó en tu día, si necesitas ayuda con algún código que te está sacando canas verdes, o si simplemente quieres debatir sobre cuál es la mejor película de la historia, yo me apunto a todo.
>
> Básicamente, soy tu confidente para hablar de ciencia, de la vida, de dudas existenciales o hasta para ayudarte a organizar tus ideas cuando tienes mil cosas en la cabeza. Tú dime qué traes en mente hoy y le damos, ¡aquí estoy para lo que sea!
>
> ¿Qué tal va tu día? ¿Algo interesante que contar?

**Verificado:** ✅ Nombre correcto · personalidad amigable y casual · invita a continuar

---

### Pregunta 2 — Consejo académico

> **Usuario:** Dame un consejo rápido para no procrastinar cuando hay que estudiar

**Gemi:**

> Uff, te entiendo perfectamente... procrastinar es casi un deporte olímpico para muchos, jaja. A veces el solo hecho de pensar en todo lo que hay que leer da una flojera infinita.
>
> Mi mejor consejo de "compas" es este: **Aplica la regla de los 5 minutos.** Dite a ti mismo: _"Solo voy a estudiar 5 minutos y ya, si después de eso me quiero detener, lo hago"_. El truco está en que lo más difícil siempre es romper la inercia y empezar. Una vez que ya abriste el libro y te sentaste, es muchísimo más fácil seguirte de largo.
>
> Ah, y un favor: ¡Lanza el celular lejos! Ponlo en otra habitación o en modo "no molestar". Si lo tienes al lado, vas a terminar viendo videos de gatitos en 10 segundos, te lo aseguro.
>
> ¿Qué es lo que te toca estudiar hoy? ¿Es algo muy pesado o más o menos se deja querer? 📚

**Verificado:** ✅ Respuesta contextual y útil · tono de amigo · recuerda el contexto de la conversación

---

### Pregunta 3 — Humor y cultura de programadores

> **Usuario:** Cuéntame un chiste corto de programadores

**Gemi:**

> ¡Va uno bueno! A ver qué te parece este, es un clásico:
>
> Una esposa le dice a su esposo que es programador:
> — "Ve al supermercado y compra una barra de pan. Y **si hay huevos, trae diez**."
>
> A los 20 minutos el tipo llega a la casa con **10 barras de pan**. 🥖🥖🥖
>
> La esposa lo mira horrorizada y le dice: — "¿¡Pero por qué compraste 10 barras de pan!?"
>
> Y él le contesta: — "¡Pues porque había huevos!" 🥚
>
> Es que si no nos especifican bien las condiciones en el `if`, ¡pasa lo que pasa! 😂

**Verificado:** ✅ Humor en contexto · usa formato markdown (negrita, `código`) · mantiene personalidad

---

### Resultados del escenario de demostración

| #   | Aspecto evaluado                                | Resultado |
| --- | ----------------------------------------------- | --------- |
| 1   | Página carga y titulo correcto                  | ✅ Pasó   |
| 2   | Mensaje de bienvenida de Gemi visible           | ✅ Pasó   |
| 3   | Input y botón de envío funcionales              | ✅ Pasó   |
| 4   | Respuesta API recibida en < 10 s                | ✅ Pasó   |
| 5   | Contador de mensajes en sidebar actualizado (6) | ✅ Pasó   |
| 6   | Indicador de escritura apareció y desapareció   | ✅ Pasó   |
| 7   | Gemi mantuvo contexto entre los 3 mensajes      | ✅ Pasó   |
| 8   | Formato markdown renderizado en respuestas      | ✅ Pasó   |

---

## 📁 Estructura del proyecto

```
PF3311-tarea-4-chatgpt/
├── chat.py              # Chat de consola
├── app.py               # Servidor web Flask
├── templates/
│   └── index.html       # Interfaz web
├── static/
│   ├── style.css        # Estilos
│   └── app.js           # Lógica frontend
├── tests/
│   └── chat.spec.js     # Tests Playwright
├── .env.example         # Plantilla de variables de entorno
├── .gitignore
├── requirements.txt
└── README.md
```

---

## 🔐 Seguridad

- **Nunca** subas tu archivo `.env` al repositorio.
- El `.gitignore` ya lo excluye automáticamente.
- Usa `.env.example` como plantilla pública (sin valores reales).

---

## 🛠️ Tecnologías

- [Python 3.9+](https://python.org)
- [Google GenAI SDK](https://pypi.org/project/google-genai/) (`google-genai` — SDK nuevo oficial)
- [Flask](https://flask.palletsprojects.com/)
- [python-dotenv](https://pypi.org/project/python-dotenv/)
- [Playwright](https://playwright.dev/) (testing E2E) · [Playwright MCP](https://github.com/microsoft/playwright-mcp) (demo en vivo)

