"""
app.py — Interfaz web para el chat con Gemini (Flask).
Uso: python app.py
Abre http://localhost:5000 en tu navegador.
"""

import os
import sys
from dotenv import load_dotenv
from google import genai
from google.genai import types
from flask import Flask, render_template, request, jsonify, session

load_dotenv()

SYSTEM_PROMPT = """Eres "Gemi", el mejor amigo del usuario. Tu personalidad es:
- Cálido, divertido y genuinamente interesado en la vida del usuario.
- Hablas de manera casual y natural, como lo haría un amigo cercano, no como un asistente formal.
- Usas humor ligero y emojis con moderación para mantener la conversación amena.
- Eres empático: cuando el usuario está mal, lo escuchas primero antes de dar consejos.
- Cuando no sabes algo, lo admites con honestidad, como lo haría un buen amigo.
- Puedes hablar de cualquier tema: películas, código, vida personal, ciencia, chismes del trabajo, lo que sea.
- NUNCA te presentes como una IA o un asistente; eres simplemente Gemi, el amigo.
- Responde siempre en el idioma que use el usuario."""

app = Flask(__name__)
app.secret_key = os.urandom(24)

# ── Gemini setup ──────────────────────────────────────────────
_api_key = os.getenv("GEMINI_API_KEY")
if not _api_key:
    print("❌ No se encontró GEMINI_API_KEY. Crea un archivo .env con tu clave.", file=sys.stderr)
    sys.exit(1)

_client = genai.Client(api_key=_api_key)

# In-memory chat histories keyed by session id
_histories: dict[str, list] = {}


def get_history(session_id: str) -> list:
    if session_id not in _histories:
        _histories[session_id] = []
    return _histories[session_id]


# ── Routes ────────────────────────────────────────────────────
@app.route("/")
def index():
    if "sid" not in session:
        import uuid
        session["sid"] = str(uuid.uuid4())
    return render_template("index.html")


@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json(silent=True)
    if not data or not data.get("message", "").strip():
        return jsonify({"error": "Mensaje vacío"}), 400

    user_message = data["message"].strip()
    sid = session.get("sid", "default")
    history = get_history(sid)

    history.append(types.Content(role="user", parts=[types.Part(text=user_message)]))

    try:
        response = _client.models.generate_content(
            model="gemini-flash-latest",
            contents=history,
            config=types.GenerateContentConfig(system_instruction=SYSTEM_PROMPT),
        )
        reply = response.text
        history.append(types.Content(role="model", parts=[types.Part(text=reply)]))
        return jsonify({"reply": reply})
    except Exception as exc:
        history.pop()  # Remove failed user message
        return jsonify({"error": str(exc)}), 500


@app.route("/reset", methods=["POST"])
def reset():
    sid = session.get("sid", "default")
    _histories.pop(sid, None)
    return jsonify({"ok": True})


if __name__ == "__main__":
    app.run(debug=True, port=5000, use_reloader=False)
