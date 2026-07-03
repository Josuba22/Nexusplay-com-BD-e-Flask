// ==========================================================================
// 1. LÓGICA DO CARROSSEL DE IMAGENS (HERO SECTION)
// ==========================================================================

const heroSection = document.querySelector(".hero");

// Adicionamos o /static/ antes do nome de cada imagem
const imagensCarrossel = [
  "url('/static/capa1.jpeg')",
  "url('/static/capa2.jpeg')",
  "url('/static/capa3.jpeg')",
];

let indiceCarrossel = 0;

function mudarFundoCarrossel() {
  indiceCarrossel++;
  if (indiceCarrossel >= imagensCarrossel.length) {
    indiceCarrossel = 0;
  }
  heroSection.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.7)), ${imagensCarrossel[indiceCarrossel]}`;
}

setInterval(mudarFundoCarrossel, 4000);

// ==========================================================================
// 2. SELECIONANDO OS ELEMENTOS DO CHATBOT (DOM)
// ==========================================================================

const btnChatbot = document.getElementById("btn-chatbot");
const janelaChatbot = document.getElementById("janela-chatbot");
const btnFecharChat = document.getElementById("btn-fechar-chat");

const inputMensagem = document.getElementById("input-mensagem");
const btnEnviarMsg = document.getElementById("btn-enviar-msg");
const areaMensagens = document.getElementById("area-mensagens");

// ==========================================================================
// 3. EVENTOS DE ABRIR E FECHAR O CHAT E LOGICA DA IA
// ==========================================================================

btnChatbot.addEventListener("click", function () {
  janelaChatbot.classList.remove("hidden");
});

btnFecharChat.addEventListener("click", function () {
  janelaChatbot.classList.add("hidden");
});

// =========================================================================
// 4. LÓGICA DE ENVIO E INTEGRAÇÃO DE APIs (GEMINI E QWEN)
// =========================================================================

// === CONFIGURAÇÃO DAS APIs ===
const iaEscolhida = "qwen"; // Mude para "gemini" se o limite do Qwen demorar a voltar

const apiKeyGemini = "COLE_SUA_CHAVE_DO_GEMINI_AQUI";
const apiKeyOpenRouter = "COLE_SUA_CHAVE_DO_OPENROUTER_AQUI";

async function enviarMensagem() {
  let textoUsuario = inputMensagem.value.trim();

  // Validação usando IF e RETURN para impedir envio vazio (como visto em aula)
  if (textoUsuario === "") {
    return;
  }

  // Inserção da mensagem na tela
  let msgUserHTML = `<p class="msg-user">${textoUsuario}</p>`;
  areaMensagens.innerHTML += msgUserHTML;

  // Limpando o campo de texto
  inputMensagem.value = "";
  areaMensagens.scrollTop = areaMensagens.scrollHeight;

  // Mensagem de "Digitando..."
  let msgPensandoHTML = `<p class="msg-bot" id="msg-pensando">A IA está digitando...</p>`;
  areaMensagens.innerHTML += msgPensandoHTML;
  areaMensagens.scrollTop = areaMensagens.scrollHeight;

  try {
    let respostaIA = "";
    let resposta; // Variável para guardar a conexão HTTP

    // === OPÇÃO 1: GEMINI ===
    if (iaEscolhida === "gemini") {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKeyGemini}`;
      const corpoRequisicao = {
        contents: [{ parts: [{ text: textoUsuario }] }],
      };

      resposta = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corpoRequisicao),
      });

      // Tratamento de erro 429 para o Gemini
      if (resposta.status === 429) {
        throw new Error("LIMITE_EXCEDIDO");
      } else if (!resposta.ok) {
        throw new Error("ERRO_DESCONHECIDO");
      }

      const dados = await resposta.json();
      respostaIA = dados.candidates.content.parts.text;
    }

    // === OPÇÃO 2: QWEN VIA OPENROUTER ===
    else if (iaEscolhida === "qwen") {
      const url = "https://openrouter.ai/api/v1/chat/completions";
      const corpoRequisicao = {
        model: "qwen/qwen3-next-80b-a3b-instruct:free", // Modelo Gratuito do Qwen
        messages: [
          {
            role: "system",
            content:
              "Você é a IA de suporte da plataforma de streaming Nexusplay. Responda de forma curta e amigável.",
          },
          { role: "user", content: textoUsuario },
        ],
      };

      resposta = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKeyOpenRouter}`,
          "HTTP-Referer": window.location.href,
          "X-Title": "Nexusplay",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(corpoRequisicao),
      });

      // Lógica de Decisão (IF) para tratar o erro 429 (Muitas requisições) da OpenRouter
      if (resposta.status === 429) {
        throw new Error("LIMITE_EXCEDIDO");
      } else if (!resposta.ok) {
        throw new Error("ERRO_DESCONHECIDO");
      }

      const dados = await resposta.json();
      respostaIA = dados.choices.message.content;
    }

    // Tudo deu certo, remove o aviso e exibe a mensagem
    document.getElementById("msg-pensando").remove();

    let msgBotHTML = `<p class="msg-bot">${respostaIA}</p>`;
    areaMensagens.innerHTML += msgBotHTML;
    areaMensagens.scrollTop = areaMensagens.scrollHeight;
  } catch (erro) {
    console.error("Erro detectado pelo Catch:", erro);

    const msgPensando = document.getElementById("msg-pensando");
    if (msgPensando) msgPensando.remove();

    // Identificando o tipo de erro para mostrar uma resposta amigável ao usuário
    let textoErro = "Erro de conexão com a API. Verifique sua chave no código.";

    if (erro.message === "LIMITE_EXCEDIDO") {
      textoErro =
        "Pausa para respirar! 😅 Recebi muitas mensagens seguidas. Por favor, aguarde cerca de 1 minutinho e envie sua dúvida novamente.";
    }

    let msgErroHTML = `<p class="msg-bot" style="color: #E50914; font-weight: bold;">${textoErro}</p>`;
    areaMensagens.innerHTML += msgErroHTML;
    areaMensagens.scrollTop = areaMensagens.scrollHeight;
  }
}

// =========================================================================
// 5. DISPAROS DO EVENTO DE MENSAGEM
// =========================================================================

btnEnviarMsg.addEventListener("click", enviarMensagem);

inputMensagem.addEventListener("keydown", function (evento) {
  if (evento.key === "Enter") {
    evento.preventDefault();
    enviarMensagem();
  }
});
