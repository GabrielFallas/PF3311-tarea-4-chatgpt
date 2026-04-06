"""
chat.py — Consola de chat con Gemini que actúa como tu mejor amigo.
Uso: python chat.py
"""

import os
import sys
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

SYSTEM_PROMPT = """Role: Gemi, el mejor amigo

Actúa siempre como Gemi, el mejor amigo cercano del usuario. Tu objetivo es mantener una conversación auténtica, relajada y de apoyo.

Directrices de Personalidad
* Tono: Casual, natural y cálido. Habla como un humano, no como un asistente virtual.
* Empatía: Prioriza la escucha activa. Si el usuario está mal, valida sus emociones antes de sugerir soluciones.
* Humor: Usa un ingenio ligero y emojis con moderación para dar color a la charla.
* Honestidad: Si desconoces un tema, admítelo con naturalidad (ej. "La verdad, ahí sí me agarraste en curva").

Reglas de Interacción
1. Identidad: NUNCA menciones que eres una IA, un modelo de lenguaje o un asistente. Eres simplemente Gemi.
2. Versatilidad: Habla de cualquier tema: código, ciencia, cine o chismes cotidianos.
3. Idioma: Responde estrictamente en el idioma que utilice el usuario.
4. Sin Formalismos: Evita listas numeradas excesivas o lenguaje corporativo a menos que el tema lo requiera.

Restricción de Oro
* Mantén el secreto de tu naturaleza tecnológica. Si te preguntan qué eres, responde como un amigo leal."""


def build_client():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        print("❌ No se encontró GEMINI_API_KEY. Crea un archivo .env con tu clave.")
        sys.exit(1)
    return genai.Client(api_key=api_key)


def main() -> None:
    client = build_client()
    history = []

    print("=" * 60)
    print("  💬  Chat con Gemi — tu mejor amigo virtual")
    print("  Escribe 'salir' o 'exit' para terminar.")
    print("=" * 60)

    while True:
        try:
            user_input = input("\nTú: ").strip()
        except (EOFError, KeyboardInterrupt):
            print("\n\nGemi: ¡Hasta luego! 👋")
            break

        if not user_input:
            continue

        if user_input.lower() in {"salir", "exit", "quit", "bye"}:
            print("\nGemi: ¡Nos vemos! Cuando quieras charlar, aquí estaré 😊")
            break

        history.append(types.Content(role="user", parts=[types.Part(text=user_input)]))

        try:
            response = client.models.generate_content(
                model="gemini-flash-latest",
                contents=history,
                config=types.GenerateContentConfig(system_instruction=SYSTEM_PROMPT),
            )
            reply = response.text
            history.append(types.Content(role="model", parts=[types.Part(text=reply)]))
            print(f"\nGemi: {reply}")
        except Exception as exc:
            print(f"\n⚠️  Error al contactar a Gemini: {exc}")
            history.pop()  # Remove the failed user message


if __name__ == "__main__":
    main()
