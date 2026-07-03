from flask import Flask, render_template, request, redirect, url_for
from config import Config
from models import db, Filme # Agora importamos o db diretamente do models

app = Flask(__name__)
app.config.from_object(Config)

# Conecta o banco de dados ao aplicativo
db.init_app(app)

# 1. Rota Home: Carrega a página inicial do Nexusplay
@app.route("/")
def index():
    return render_template("index.html")


# 2. Rota Ler (Read): Lista os filmes no catálogo
@app.route("/catalogo")
def listar_filmes():
    # Faz o equivalente a um SELECT * FROM filmes
    filmes_lista = Filme.query.all()
    return render_template("catalogo.html", filmes=filmes_lista)


# 3. Rota Criar (Create): Insere um novo filme
@app.route("/novo-filme", methods=["GET", "POST"])
def novo_filme():
    if request.method == "POST":
        # Pega as informações preenchidas no formulário HTML
        titulo = request.form["titulo"]
        categoria = request.form["categoria"]
        imagem = request.form["imagem"]

        # Insere e salva no banco de dados
        novo = Filme(titulo=titulo, categoria=categoria, imagem=imagem)
        db.session.add(novo)
        db.session.commit()
        return redirect(url_for("listar_filmes"))

    return render_template("novo_filme.html")


# 4. Rota Atualizar (Update): Edita um filme existente
@app.route("/editar-filme/<int:id>", methods=["GET", "POST"])
def editar_filme(id):
    filme = Filme.query.get(id)  # Busca o filme pelo ID
    if request.method == "POST":
        filme.titulo = request.form["titulo"]
        filme.categoria = request.form["categoria"]
        filme.imagem = request.form["imagem"]
        db.session.commit()
        return redirect(url_for("listar_filmes"))

    return render_template("editar_filme.html", filme=filme)


# 5. Rota Deletar (Delete): Exclui um filme
@app.route("/excluir-filme/<int:id>")
def excluir_filme(id):
    filme = Filme.query.get(id)
    db.session.delete(filme)
    db.session.commit()
    return redirect(url_for("listar_filmes"))


if __name__ == "__main__":
    # Cria as tabelas no banco caso ainda não existam e roda o app
    with app.app_context():
        db.create_all()
    app.run()
