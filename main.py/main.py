from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from typing import List, Optional
from google.cloud import firestore
import os

# Configure o caminho para a chave do Firebase
os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = "serviceAccountKey.json"

app = FastAPI(title="API Club Dollar - Barbearia")

# Adicionando o middleware de CORS
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

db = firestore.Client()
collection_name = "clientes"
class Cliente(BaseModel):
    id: Optional[str] = None
    nome: str
    email: EmailStr
    telefone: str

class Contato(BaseModel):
    id: Optional[str] = None
    nome: str
    email: EmailStr
    servico: str
    mensagem: str
@app.post("/clientes/create", response_model=Cliente)
def create_cliente(cliente: Cliente):
    doc_ref = db.collection(collection_name).document()
    cliente.id = doc_ref.id
    doc_ref.set(cliente.dict(exclude={"id"}))
    return cliente

@app.get("/clientes/read/all", response_model=List[Cliente])
def read_all_clientes():
    """Lê todos os clientes do banco de dados."""
    clientes = []
    docs = db.collection(collection_name).stream()
    for doc in docs:
        data = doc.to_dict()
        data["id"] = doc.id
        clientes.append(Cliente(**data))
    return clientes

@app.get("/clientes/read/search/{nome}", response_model=List[Cliente])
def read_cliente_por_nome(nome: str):
    """Busca clientes cujo nome começa com o termo pesquisado."""
    clientes = []
    docs = db.collection(collection_name).where("nome", ">=", nome).where("nome", "<=", nome + "\uf8ff").stream()
    for doc in docs:
        data = doc.to_dict()
        data["id"] = doc.id
        clientes.append(Cliente(**data))
    return clientes
@app.put("/clientes/update/{cliente_id}", response_model=Cliente)
def update_cliente(cliente_id: str, cliente: Cliente):
    doc_ref = db.collection(collection_name).document(cliente_id)
    if not doc_ref.get().exists:
        raise HTTPException(status_code=404, detail="Cliente não encontrado")
    doc_ref.update(cliente.dict(exclude={"id"}))
    cliente.id = cliente_id
    return cliente
@app.delete("/clientes/delete/{cliente_id}")
def delete_cliente(cliente_id: str):
    doc_ref = db.collection(collection_name).document(cliente_id)
    if not doc_ref.get().exists:
        raise HTTPException(status_code=404, detail="Cliente não encontrado")
    doc_ref.delete()
    return {"detail": "Cliente excluído com sucesso"}

@app.post("/contato/create", response_model=Contato)
def create_contato(contato: Contato):
    doc_ref = db.collection("contatos").document()
    contato.id = doc_ref.id
    doc_ref.set(contato.dict(exclude={"id"}))
    return contato