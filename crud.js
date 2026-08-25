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
    let referencia = doc(db, "salas", codigo);
    let sala = await getDoc(referencia);

    while (sala.exists()) {
        codigo = gerarCodigo();
        referencia = doc(db, "salas", codigo);
        sala = await getDoc(referencia);
    }

    await setDoc(referencia, {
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

    await runTransaction(db, async transaction => {
        const sala = await transaction.get(referencia);

        if (!sala.exists()) {
            throw new Error("Sala não encontrada.");
        }

        const dados = sala.data();

        if (dados.jogadorX === idJogador || dados.jogadorO === idJogador) {
            return;
        }

        if (dados.jogadorO) {
            throw new Error("Essa sala já está cheia.");
        }

        transaction.update(referencia, {
            jogadorO: idJogador,
            status: "jogando"
        });
    });

    const salaAtualizada = await getDoc(referencia);

    return salaAtualizada.data();
}


function observarSala(codigo, funcao) {
    return onSnapshot(
        doc(db, "salas", codigo),
        sala => {
            if (sala.exists()) {
                funcao(sala.data());
            } else {
                funcao(null);
            }
        },
        erro => {
            console.error("Erro ao observar sala:", erro);
        }
    );
}


function verificarVencedor(tabuleiro) {
    const combinacoes = [
        [0, 1, 2],
        [3, 4, 5],
        [6, 7, 8],
        [0, 3, 6],
        [1, 4, 7],
        [2, 5, 8],
        [0, 4, 8],
        [2, 4, 6]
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

        if (!sala.exists()) {
            throw new Error("Sala não existe.");
        }

        const dados = sala.data();

        let jogador;

        if (dados.jogadorX === idJogador) {
            jogador = "X";
        } else if (dados.jogadorO === idJogador) {
            jogador = "O";
        } else {
            throw new Error("Você não pertence a essa sala.");
        }

        if (dados.status !== "jogando") {
            throw new Error("A partida não está acontecendo.");
        }

        if (dados.turno !== jogador) {
            throw new Error("Não é sua vez.");
        }

        if (dados.tabuleiro[posicao] !== "") {
            throw new Error("Casa ocupada.");
        }

        const tabuleiro = [...dados.tabuleiro];

        tabuleiro[posicao] = jogador;

        const vencedor = verificarVencedor(tabuleiro);

        if (vencedor) {
            transaction.update(referencia, {
                tabuleiro: tabuleiro,
                status: "finalizado",
                vencedor: vencedor
            });

            return;
        }

        if (!tabuleiro.includes("")) {
            transaction.update(referencia, {
                tabuleiro: tabuleiro,
                status: "empate",
                vencedor: "empate"
            });

            return;
        }

        transaction.update(referencia, {
            tabuleiro: tabuleiro,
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