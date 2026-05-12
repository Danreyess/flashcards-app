from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import sqlite3

#Crear la app
app = FastAPI()
#Es simplemente crear una instancia de FastAPI todo lo que viene despues se conecta a este objeto app

#El CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

#Imaginalo como una politica de seguridad
#El ["*"] significa "acepta peticiones de cualquier origen"

#Conectar a la base de datos
def get_db():
    conn = sqlite3.connect("flashcards.db")
    conn.row_factory = sqlite3.Row
    return conn

#sqlite3.connect("flashcards.db") abre la base de datos
#conn.row_factory = sqlite3.Row hace que los resultados se puedan convertir a diccionario facilmente, 
#Sin esto los datos vienen como tuplas y no como ["id": 1 "word": "hello"]

#El endpoint GET/cards
@app.get("/cards")
def get_cards():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM cards")
    cards = cursor.fetchall()
    conn.close()
    return[dict(card) for card in cards]

# @app.get("/cards") — cuando alguien haga una petición GET a /cards, ejecuta esta función
# cursor — es como un puntero que ejecuta queries en la base de datos
# cursor.execute("SELECT * FROM cards") — trae todas las cards
# fetchall() — recoge todos los resultados
# conn.close() — cierra la conexión, buena práctica siempre
# [dict(card) for card in cards] — convierte cada card a diccionario para poder devolverla como JSON

#El endpoint POST/progress
@app.post("/progress")
def save_progress(card_id: int, knew: bool):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO progress (card_id, knew) VALUES (?, ?)",
        (card_id, knew)
    )
    conn.commit()
    conn.close()
    return {"message": "ok"}

# @app.post("/progress") — cuando alguien haga una petición POST a /progress, ejecuta esta función
# card_id: int, knew: bool — los datos que recibe (qué card y si la supo o no)
# INSERT INTO progress — guarda el resultado en la tabla progress
# Los ? son placeholders de seguridad — evitan inyección SQL
# conn.commit() — confirma que los cambios se guarden en la base de datos