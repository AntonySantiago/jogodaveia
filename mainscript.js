import {
    criarSala,
    entrarSala,
    observarSala,
    fazerJogada,
    reiniciarSala,
    apagarSala
} from "./crud.js";

const menu = document.querySelector("#menu");
const jogo = document.querySelector("#jogo");
const criar = document.querySelector("#criarSala");
const entrar = document.querySelector("#entrarSala");
const codigoInput = document.querySelector("#codigoSala");
const mensagem = document.querySelector("#mensagem");
const salaTexto = document.querySelector("#salaTexto");
const jogadorTexto = document.querySelector("#jogadorTexto");
const status = document.querySelector("#status");
const jogarNovamente = document.querySelector("#jogarNovamente");
const sair = document.querySelector("#sairSala");
const casas = document.querySelectorAll("#tabuleiro button");

let idJogador = localStorage.getItem("idJogador");

if (!idJogador) {
    idJogador = crypto.randomUUID();
    localStorage.setItem("idJogador", idJogador);
}

let codigoAtual;
let meuJogador;
let pararObservacao;

criar.addEventListener("click", async () => {
    try {
        const codigo = await criarSala(idJogador);

        codigoAtual = codigo;
        meuJogador = "X";

        abrirJogo();
        observar();
    } catch (erro) {
        mensagem.innerText = erro.message;
    }
});

entrar.addEventListener("click", async () => {
    try {
        const codigo = codigoInput.value.trim().toUpperCase();

        if (!codigo) {
            mensagem.innerText = "Digite o código da sala.";
            return;
        }

        const dados = await entrarSala(codigo, idJogador);

        codigoAtual = codigo;
        meuJogador = dados?.jogadorX === idJogador ? "X" : "O";

        if (!dados) meuJogador = "O";

        abrirJogo();
        observar();
    } catch (erro) {
        mensagem.innerText = erro.message;
    }
});

function abrirJogo() {
    menu.style.display = "none";
    jogo.style.display = "block";
    salaTexto.innerText = "Sala: " + codigoAtual;
    jogadorTexto.innerText = "Você é: " + meuJogador;
    sair.style.display = "inline-block";
}

function observar() {
    pararObservacao = observarSala(codigoAtual, atualizarTela);
}

function atualizarTela(dados) {
    if (!dados) {
        alert("A sala foi encerrada.");
        location.reload();
        return;
    }

    casas.forEach((casa, i) => {
        casa.innerText = dados.tabuleiro[i];
        casa.disabled =
            dados.tabuleiro[i] !== "" ||
            dados.status !== "jogando" ||
            dados.turno !== meuJogador;
    });

    if (dados.status === "aguardando") {
        status.innerText = "Aguardando outro jogador...";
        return;
    }

    if (dados.status === "jogando") {
        status.innerText = "Vez de: " + dados.turno;
        return;
    }

    if (dados.status === "empate") {
        status.innerText = "Empate!";
        jogarNovamente.style.display = "inline-block";
        return;
    }

    if (dados.status === "finalizado") {
        status.innerText =
            dados.vencedor === meuJogador
                ? "Você venceu!"
                : "Você perdeu!";

        jogarNovamente.style.display = "inline-block";
    }
}

casas.forEach(casa => {
    casa.addEventListener("click", async () => {
        try {
            await fazerJogada(
                codigoAtual,
                idJogador,
                Number(casa.dataset.posicao)
            );
        } catch (erro) {
            status.innerText = erro.message;
        }
    });
});

jogarNovamente.addEventListener("click", async () => {
    await reiniciarSala(codigoAtual);
});

sair.addEventListener("click", async () => {
    if (pararObservacao) pararObservacao();

    await apagarSala(codigoAtual);

    location.reload();
});