from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

app = FastAPI()

# 1. Permitir que Angular (localhost:4200) se conecte a FastAPI
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 2. Modelos idénticos a tu interfaz Producto en Angular
class ProductoEntrada(BaseModel):
    nombre: str
    categoria: str
    precio: float
    stock: int

class Producto(ProductoEntrada):
    id: int

# Base de datos temporal en memoria (luego puedes cambiarla a PostgreSQL/MongoDB)
productos_db: List[Producto] = [
    Producto(id=1, nombre="Laptop", categoria="Computadoras", precio=750, stock=10),
    Producto(id=2, nombre="Mouse", categoria="Periféricos", precio=18, stock=3),
    Producto(id=3, nombre="Teclado", categoria="Periféricos", precio=30, stock=15),
    Producto(id=4, nombre="Monitor", categoria="Computadoras", precio=190, stock=4),
    Producto(id=5, nombre="Router", categoria="Redes", precio=65, stock=8),
]

@app.get("/productos", response_model=List[Producto])
def listar():
    return productos_db

@app.get("/productos/{producto_id}", response_model=Producto)
def buscar(producto_id: int):
    for p in productos_db:
        if p.id == producto_id:
            return p
    raise HTTPException(status_code=404, detail="Producto no encontrado")

@app.post("/productos", response_model=Producto)
def crear(datos: ProductoEntrada):
    nuevo_id = max([p.id for p in productos_db], default=0) + 1
    nuevo = Producto(id=nuevo_id, **datos.model_dump())
    productos_db.append(nuevo)
    return nuevo

@app.put("/productos/{producto_id}", response_model=Producto)
def actualizar(producto_id: int, datos: ProductoEntrada):
    for i, p in enumerate(productos_db):
        if p.id == producto_id:
            actualizado = Producto(id=producto_id, **datos.model_dump())
            productos_db[i] = actualizado
            return actualizado
    raise HTTPException(status_code=404, detail="Producto no encontrado")

@app.delete("/productos/{producto_id}")
def eliminar(producto_id: int):
    global productos_db
    inicial = len(productos_db)
    productos_db = [p for p in productos_db if p.id != producto_id]
    if len(productos_db) == inicial:
        raise HTTPException(status_code=404, detail="Producto no encontrado")
    return {"mensaje": "Eliminado"}