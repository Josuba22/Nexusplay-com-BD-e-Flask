from flask_sqlalchemy import SQLAlchemy

# Inicializa o banco aqui para evitar o erro circular
db = SQLAlchemy()


class Filme(db.Model):
    __tablename__ = "filmes"
    id = db.Column(db.Integer, primary_key=True)
    titulo = db.Column(db.String(100), nullable=False)
    categoria = db.Column(db.String(50), nullable=False)
    imagem = db.Column(db.String(100), nullable=False)
