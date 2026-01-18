let matriz = [];
let matrizOriginal = [];
let celulaSelecionada = null;
let celulasFixas = new Set();

function inicializar() {
    criarMatriz();
    criarGrade();
    adicionarEventListeners();
    novoJogo();
}

function criarMatriz() {
    matriz = [];
    for (let i = 0; i < 9; i++) {
        matriz[i] = new Array(9).fill(0);
    }
}

function criarGrade() {
    const grid = document.getElementById('sudoku-grid');
    grid.innerHTML = '';
    
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.linha = i;
            cell.dataset.coluna = j;
            cell.textContent = '';
            grid.appendChild(cell);
        }
    }
}

function atualizarGrade() {
    const cells = document.querySelectorAll('.cell');
    cells.forEach(cell => {
        const linha = parseInt(cell.dataset.linha);
        const coluna = parseInt(cell.dataset.coluna);
        const valor = matriz[linha][coluna];
        
        cell.textContent = valor === 0 ? '' : valor;
        cell.classList.remove('fixed', 'error');
        
        const cellKey = `${linha}-${coluna}`;
        if (celulasFixas.has(cellKey)) {
            cell.classList.add('fixed');
        }
    });
}

function adicionarEventListeners() {
    document.querySelectorAll('.cell').forEach(cell => {
        cell.addEventListener('click', () => {
            if (!cell.classList.contains('fixed')) {
                document.querySelectorAll('.cell').forEach(c => c.classList.remove('selected'));
                cell.classList.add('selected');
                celulaSelecionada = {
                    linha: parseInt(cell.dataset.linha),
                    coluna: parseInt(cell.dataset.coluna)
                };
            }
        });
    });

    document.getElementById('btnNovoJogo').addEventListener('click', novoJogo);

    document.getElementById('btnResolver').addEventListener('click', resolverJogo);

    document.getElementById('btnLimpar').addEventListener('click', limparJogo);

    document.addEventListener('keydown', (e) => {
        if (!celulaSelecionada) return;
        
        if (e.key >= '1' && e.key <= '9') {
            const numero = parseInt(e.key);
            inserirNumero(celulaSelecionada.linha, celulaSelecionada.coluna, numero);
        } 
        else if (e.key === 'Delete' || e.key === 'Backspace') {
            limparCelula(celulaSelecionada.linha, celulaSelecionada.coluna);
        }
        else if (e.key === 'ArrowUp' && celulaSelecionada.linha > 0) {
            e.preventDefault();
            const novaCelula = document.querySelector(`.cell[data-linha="${celulaSelecionada.linha - 1}"][data-coluna="${celulaSelecionada.coluna}"]`);
            if (novaCelula && !novaCelula.classList.contains('fixed')) {
                novaCelula.click();
            }
        }
        else if (e.key === 'ArrowDown' && celulaSelecionada.linha < 8) {
            e.preventDefault();
            const novaCelula = document.querySelector(`.cell[data-linha="${celulaSelecionada.linha + 1}"][data-coluna="${celulaSelecionada.coluna}"]`);
            if (novaCelula && !novaCelula.classList.contains('fixed')) {
                novaCelula.click();
            }
        }
        else if (e.key === 'ArrowLeft' && celulaSelecionada.coluna > 0) {
            e.preventDefault();
            const novaCelula = document.querySelector(`.cell[data-linha="${celulaSelecionada.linha}"][data-coluna="${celulaSelecionada.coluna - 1}"]`);
            if (novaCelula && !novaCelula.classList.contains('fixed')) {
                novaCelula.click();
            }
        }
        else if (e.key === 'ArrowRight' && celulaSelecionada.coluna < 8) {
            e.preventDefault();
            const novaCelula = document.querySelector(`.cell[data-linha="${celulaSelecionada.linha}"][data-coluna="${celulaSelecionada.coluna + 1}"]`);
            if (novaCelula && !novaCelula.classList.contains('fixed')) {
                novaCelula.click();
            }
        }
    });
}

function inserirNumero(linha, coluna, numero) {
    const cellKey = `${linha}-${coluna}`;
    if (celulasFixas.has(cellKey)) {
        mostrarMensagem('Esta célula é fixa e não pode ser alterada!', 'error');
        return;
    }

    // Verificar se pode colocar
    const valorAnterior = matriz[linha][coluna];
    matriz[linha][coluna] = 0;
    
    if (podeColocar(matriz, linha, coluna, numero)) {
        matriz[linha][coluna] = numero;
        atualizarGrade();
        
        if (verificarVitoria()) {
            mostrarMensagem('Parabéns! Você completou o Sudoku!', 'success');
        }
    } else {
        matriz[linha][coluna] = valorAnterior;
        mostrarMensagem('Este número não pode ser colocado aqui!', 'error');
        const cell = document.querySelector(`.cell[data-linha="${linha}"][data-coluna="${coluna}"]`);
        if (cell) {
            cell.classList.add('error');
            setTimeout(() => cell.classList.remove('error'), 1000);
        }
    }
}

function limparCelula(linha, coluna) {
    const cellKey = `${linha}-${coluna}`;
    if (celulasFixas.has(cellKey)) {
        mostrarMensagem('Esta célula é fixa e não pode ser alterada!', 'error');
        return;
    }
    
    matriz[linha][coluna] = 0;
    atualizarGrade();
}

function novoJogo() {
    criarMatriz();
    celulasFixas.clear();
    
    const resolvido = resolverSudoku(matriz);
    
    if (!resolvido) {
        mostrarMensagem('Erro ao gerar o sudoku. Tente novamente!', 'error');
        criarMatriz();
        atualizarGrade();
        return;
    }
    
    // Verificar se a matriz foi preenchida completamente
    let preenchido = true;
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (matriz[i][j] === 0) {
                preenchido = false;
                break;
            }
        }
        if (!preenchido) break;
    }
    
    if (!preenchido) {
        mostrarMensagem('Erro ao gerar o sudoku. Tente novamente!', 'error');
        criarMatriz(); 
        atualizarGrade();
        return;
    }
    
    matrizOriginal = matriz.map(linha => [...linha]);
    
    criarDesafio(matriz, 40);
    
    // Marcar células fixas
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (matriz[i][j] !== 0) {
                celulasFixas.add(`${i}-${j}`);
            }
        }
    }
    
    atualizarGrade();
    celulaSelecionada = null;
    document.querySelectorAll('.cell').forEach(c => c.classList.remove('selected'));
    mostrarMensagem('Novo jogo iniciado! Clique em uma célula e digite um número.', 'info');
}

function resolverJogo() {
    matriz = matrizOriginal.map(linha => [...linha]);
    atualizarGrade();
    mostrarMensagem('Sudoku resolvido!', 'success');
}

function limparJogo() {
    // Limpar apenas células não fixas
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            const cellKey = `${i}-${j}`;
            if (!celulasFixas.has(cellKey)) {
                matriz[i][j] = 0;
            }
        }
    }
    atualizarGrade();
    mostrarMensagem('Jogo limpo!', 'info');
}

function verificarVitoria() {
    for (let i = 0; i < 9; i++) {
        for (let j = 0; j < 9; j++) {
            if (matriz[i][j] === 0) {
                return false;
            }
        }
    }
    return true;
}

function mostrarMensagem(texto, tipo) {
    const mensagem = document.getElementById('mensagem');
    mensagem.textContent = texto;
    mensagem.className = `mensagem ${tipo}`;
    
    setTimeout(() => {
        mensagem.textContent = '';
        mensagem.className = 'mensagem';
    }, 3000);
}

document.addEventListener('DOMContentLoaded', inicializar);