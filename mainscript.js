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


let codigoAtual = "";
let meuJogador = "";
let pararObservacao = null;


jogo.style.display = "none";
jogarNovamente.style.display = "none";
sair.style.display = "none";


criar.addEventListener("click", async () => {
    try {
        mensagem.innerText = "Criando sala...";

        const codigo = await criarSala(idJogador);

        codigoAtual = codigo;
        meuJogador = "X";

        abrirJogo();
        observar();

    } catch (erro) {
        console.error(erro);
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

        mensagem.innerText = "Entrando...";

        const dados = await entrarSala(codigo, idJogador);

        codigoAtual = codigo;

        if (dados.jogadorX === idJogador) {
            meuJogador = "X";
        } else if (dados.jogadorO === idJogador) {
            meuJogador = "O";
        } else {
            throw new Error("Não foi possível entrar na sala.");
        }

        abrirJogo();
        observar();

    } catch (erro) {
        console.error(erro);
        mensagem.innerText = erro.message;
    }
});


function abrirJogo() {
    menu.style.display = "none";
    jogo.style.display = "block";

    salaTexto.innerText = "Sala: " + codigoAtual;
    jogadorTexto.innerText = "Você é: " + meuJogador;

    jogarNovamente.style.display = "none";
    sair.style.display = "inline-block";
}


function observar() {
    if (pararObservacao) {
        pararObservacao();
    }

    pararObservacao = observarSala(
        codigoAtual,
        atualizarTela
    );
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


    jogarNovamente.style.display = "none";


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

        if (dados.vencedor === meuJogador) {
            status.innerText = "Você venceu!";
        } else {
            status.innerText = "Você perdeu!";
        }

        jogarNovamente.style.display = "inline-block";
    }
}


casas.forEach(casa => {

    casa.addEventListener("click", async () => {

        try {

            const posicao = Number(
                casa.dataset.posicao
            );

            await fazerJogada(
                codigoAtual,
                idJogador,
                posicao
            );

        } catch (erro) {

            console.error(erro);
            status.innerText = erro.message;

        }

    });

});


jogarNovamente.addEventListener("click", async () => {

    try {

        await reiniciarSala(codigoAtual);

    } catch (erro) {

        console.error(erro);
        status.innerText = erro.message;

    }

});


sair.addEventListener("click", async () => {

    try {

        if (pararObservacao) {
            pararObservacao();
        }

        await apagarSala(codigoAtual);

        location.reload();

    } catch (erro) {

        console.error(erro);
        status.innerText = erro.message;

    }

});