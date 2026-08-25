import { db } from "./firebase.js";
import {
    doc,
    setDoc,
    getDoc,
    updateDoc,
    deleteDoc,
    onSnapshot,
    runTransaction
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

function gerarCodigo() {
    const letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let codigo = "";

    for (let i = 0; i < 6; i++) {
        codigo += letras[Math.floor(Math.random() * letras.length)];
    }

    return codigo;
}

async function criarSala(idJogador) {
    let codigo = gerarCodigo();
    let sala = await getDoc(doc(db, "salas", codigo));

    while (sala.exists()) {
        codigo = gerarCodigo();
        sala = await getDoc(doc(db, "salas", codigo));
    }

    await setDoc(doc(db, "salas", codigo), {
        jogadorX: idJogador,
        jogadorO: null,
        turno: "X",
        status: "aguardando",
        vencedor: null,
        tabuleiro: ["", "", "", "", "", "", "", "", ""]
    });

    return codigo;
}

async function entrarSala(codigo, idJogador) {
    const referencia = doc(db, "salas", codigo);
    const sala = await getDoc(referencia);

    if (!sala.exists()) throw new Error("Sala não encontrada.");

    const dados = sala.data();

    if (dados.jogadorX === idJogador) return dados;
    if (dados.jogadorO) throw new Error("Essa sala já está cheia.");

    await updateDoc(referencia, {
        jogadorO: idJogador,
        status: "jogando"
    });
}

function observarSala(codigo, funcao) {
    return onSnapshot(doc(db, "salas", codigo), sala => {
        funcao(sala.exists() ? sala.data() : null);
    });
}

function verificarVencedor(tabuleiro) {
    const combinacoes = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ];

    for (const [a, b, c] of combinacoes) {
        if (
            tabuleiro[a] &&
            tabuleiro[a] === tabuleiro[b] &&
            tabuleiro[a] === tabuleiro[c]
        ) {
            return tabuleiro[a];
        }
    }

    return null;
}

async function fazerJogada(codigo, idJogador, posicao) {
    const referencia = doc(db, "salas", codigo);

    await runTransaction(db, async transaction => {
        const sala = await transaction.get(referencia);

        if (!sala.exists()) throw new Error("Sala não existe.");

        const dados = sala.data();
        const jogador = dados.jogadorX === idJogador ? "X" : "O";

        if (dados.status !== "jogando") throw new Error("A partida acabou.");
        if (dados.turno !== jogador) throw new Error("Não é sua vez.");
        if (dados.tabuleiro[posicao]) throw new Error("Casa ocupada.");

        const tabuleiro = [...dados.tabuleiro];
        tabuleiro[posicao] = jogador;

        const vencedor = verificarVencedor(tabuleiro);

        if (vencedor) {
            transaction.update(referencia, {
                tabuleiro,
                status: "finalizado",
                vencedor
            });
            return;
        }

        if (!tabuleiro.includes("")) {
            transaction.update(referencia, {
                tabuleiro,
                status: "empate",
                vencedor: "empate"
            });
            return;
        }

        transaction.update(referencia, {
            tabuleiro,
            turno: jogador === "X" ? "O" : "X"
        });
    });
}

async function reiniciarSala(codigo) {
    await updateDoc(doc(db, "salas", codigo), {
        turno: "X",
        status: "jogando",
        vencedor: null,
        tabuleiro: ["", "", "", "", "", "", "", ""]
    });
}

async function apagarSala(codigo) {
    await deleteDoc(doc(db, "salas", codigo));
}

export {
    criarSala,
    entrarSala,
    observarSala,
    fazerJogada,
    reiniciarSala,
    apagarSala
};