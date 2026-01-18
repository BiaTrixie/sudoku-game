function encontrarVazio(matriz) {
    for (let linha = 0; linha < 9; linha++) {
        for (let coluna = 0; coluna < 9; coluna++) {
            if (matriz[linha][coluna] === 0) {
                return [linha, coluna];
            }
        }
    }
    return null;
}

function podeColocar(matriz, linha, coluna, numero) {

    for (let i = 0; i < 9; i++) {
        if (matriz[linha][i] === numero) {
            return false;
        }
    }

    for (let i = 0; i < 9; i++) {
        if (matriz[i][coluna] === numero) {
            return false;
        }
    }

    let inicioLinha = Math.floor(linha / 3) * 3;
    let inicioColuna = Math.floor(coluna / 3) * 3;

    for (let i = inicioLinha; i < inicioLinha + 3; i++) {
        for (let j = inicioColuna; j < inicioColuna + 3; j++) {
            if (matriz[i][j] === numero) {
                return false;
            }
        }
    }

    return true;
}

function resolverSudoku(matriz) {
    let posicao = encontrarVazio(matriz);

    if (posicao === null) {
        return true;
    }

    let linha = posicao[0];
    let coluna = posicao[1];

    let numeros = [1,2,3,4,5,6,7,8,9];

    numeros.sort(() => Math.random() - 0.5);

    for (let numero of numeros) {
        if (podeColocar(matriz, linha, coluna, numero)) {
            matriz[linha][coluna] = numero;

            if (resolverSudoku(matriz)) {
                return true;
            }

            matriz[linha][coluna] = 0;
        }
    }

    return false;
}


function criarDesafio(matriz, quantidadeRemover) {
    let removidos = 0;

    while (removidos < quantidadeRemover) {
        let linha = Math.floor(Math.random() * 9);
        let coluna = Math.floor(Math.random() * 9);

        if (matriz[linha][coluna] !== 0) {
            matriz[linha][coluna] = 0;
            removidos++;
        }
    }
}

function jogarNumero(matriz, linha, coluna, numero) {
    if (podeColocar(matriz, linha, coluna, numero)) {
        matriz[linha][coluna] = numero;
        return true;
    } else {
        return false;
    }
}