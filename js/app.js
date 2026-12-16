
let produtos = [];

let movimentacoes = [];

let produtoSelecionado = null;

// Elemento de filtros
const filtroProduto = document.getElementById("filtro-produto");
const filtroMarca = document.getElementById("filtro-marca");
const filtroTamanho = document.getElementById("filtro-tamanho");
const filtroCor = document.getElementById("filtro-cor");
const somenteEmEstoque = document.getElementById("somente-em-estoque");

// Elemento de ordenação
const ordenacaoPreco = document.getElementById("ordenacao-preco");

// Elemento onde os produtos serão exibidos
const listaProdutos = document.getElementById("lista-produtos");

// Elementos do modal de novo produto
const botaoAdicionarProduto = document.getElementById("adicionar-produto");
const modalNovoProduto = document.getElementById("modal-novo-produto");
const botaoFecharNovoProduto = document.getElementById("fechar-novo-produto");
const novoFoto = document.getElementById("novo-foto");
const botaoSalvarNovoProduto = document.getElementById("salvar-novo-produto");
const novoCodigo = document.getElementById("novo-codigo");
const novoProduto = document.getElementById("novo-produto");
const novoMarca = document.getElementById("novo-marca");
const novoTamanho = document.getElementById("novo-tamanho");
const novoCor = document.getElementById("novo-cor");
const novoQuantidade = document.getElementById("novo-quantidade");
const novoPrecoCusto = document.getElementById("novo-preco-custo");
const novoPrecoVenda = document.getElementById("novo-preco-venda");

// Elementos do editor de fotos
const previewFotoContainer = document.getElementById("preview-foto-container");
const previewFoto = document.getElementById("preview-foto");
const editorFoto = document.getElementById("editor-foto");
const areaRecorte = document.getElementById("area-recorte");
const imagemRecorte = document.getElementById("imagem-recorte");
const zoomFoto = document.getElementById("zoom-foto");
let escalaBase = 1;
let larguraImagemBase = 0;
let alturaImagemBase = 0;
let posicaoX = 0;
let posicaoY = 0;
let arrastandoFoto = false;
let inicioArrasteX = 0;
let inicioArrasteY = 0;
const ponteirosAtivos = new Map();
// Referências iniciais do gesto de pinça
let distanciaInicialPinch = 0;
let zoomInicialPinch = 1;
let anguloInicialPinch = 0;
let rotacaoInicialPinch = 0;
let pontoInicialPinchX = 0;
let pontoInicialPinchY = 0;
let centroInicialImagemX = 0;
let centroInicialImagemY = 0;
const rotacaoFoto = document.getElementById("rotacao-foto");
const valorRotacao = document.getElementById("valor-rotacao");
let zoomAtual = 1;
const botaoGirar90 = document.getElementById("girar-90");
let rotacaoTotal = 0;
const botaoAplicarRecorte = document.getElementById("aplicar-recorte");
let fotoRecortada = null;
const modalPreviewRecorte = document.getElementById("modal-preview-recorte");
const fotoPreviewRecorte = document.getElementById("foto-preview-recorte");
const botaoRefazerRecorte = document.getElementById("refazer-recorte");
const botaoConfirmarRecorte = document.getElementById("confirmar-recorte");

// Elementos do modal de produto
const modalProduto = document.getElementById("modal-produto");
const modalNome = document.getElementById("modal-nome");
const modalDetalhes = document.getElementById("modal-detalhes");
const botaoFecharModal = document.getElementById("fechar-modal");
const modalFoto = document.getElementById("modal-foto");
const historicoMovimentacoes = document.getElementById("historico-movimentacoes");
const statusEstoque = document.getElementById("status-estoque");

// Elementos da movimentação de estoque
const tipoMovimentacao = document.getElementById("tipo-movimentacao");
const quantidadeMovimentacao = document.getElementById("quantidade-movimentacao");
const observacaoMovimentacao = document.getElementById("observacao-movimentacao");
const botaoRegistrarMovimentacao = document.getElementById("registrar-movimentacao");

// Função para formatar o valor monetário no campo de entrada
function formatarMoeda(campo) {
    // Mantém somente os algarismos digitados
    const numeros = campo.value.replace(/\D/g, "");

    // Interpreta os algarismos como centavos
    const centavos = Number(numeros || 0);

    // Converte para o formato monetário brasileiro
    campo.value = (centavos / 100).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// Função para converter o valor monetário formatado em centavos
function converterParaCentavos(valor) {
    const numeros = valor.replace(/\D/g, "");

    return Number(numeros || 0);
}

// Função para limpar os campos do formulário de novo produto
function limparFormularioNovoProduto() {
    novoCodigo.value = "";
    novoProduto.value = "";
    novoMarca.value = "";
    novoTamanho.value = "";
    novoCor.value = "";
    novoQuantidade.value = "0";

    novoPrecoCusto.value = "R$ 0,00";
    novoPrecoVenda.value = "R$ 0,00";

    novoFoto.value = "";
    fotoRecortada = null;
    imagemRecorte.src = "";
    editorFoto.hidden = true;
    zoomFoto.value = 1;
}

// Função para cadastrar um novo produto
function cadastrarNovoProduto() {
    if (!validarNovoProduto()) {
        return;
    }

    const novoId = Math.max(
        0,
        ...produtos.map(produto => produto.id)
    ) + 1;
    
    const arquivoFoto = novoFoto.files[0];

    const fotoProduto = fotoRecortada
        ? URL.createObjectURL(fotoRecortada)
        : arquivoFoto
            ? URL.createObjectURL(arquivoFoto)
            : "";

    const produto = {
        id: novoId,
        codigo: novoCodigo.value.trim(),
        produto: novoProduto.value.trim().toUpperCase(),
        marca: novoMarca.value.trim().toUpperCase(),
        tamanho: novoTamanho.value.trim().toUpperCase(),
        cor: novoCor.value.trim().toUpperCase(),
        quantidade: Number(novoQuantidade.value),
        precoCusto: converterParaCentavos(novoPrecoCusto.value),
        precoVenda: converterParaCentavos(novoPrecoVenda.value),
        foto: fotoProduto
    };

    produtos.push(produto);
    atualizarFiltros();
    exibirProdutos();

    alert("Produto cadastrado com sucesso!");

    limparFormularioNovoProduto();
    novoCodigo.focus();

}

// Função para validar os campos obrigatórios do novo produto
function validarNovoProduto() {
    const camposObrigatorios = [
        document.getElementById("novo-codigo"),
        document.getElementById("novo-produto"),
        document.getElementById("novo-marca"),
        document.getElementById("novo-tamanho"),
        document.getElementById("novo-cor"),
        document.getElementById("novo-preco-custo"),
        document.getElementById("novo-preco-venda")
    ];

    const algumCampoVazio = camposObrigatorios.some(
        campo => campo.value.trim() === ""
    );

    if (algumCampoVazio) {
        alert("Preencha todos os campos obrigatórios.");
        return false;
    }

    const quantidade = Number(novoQuantidade.value);

    if (!Number.isInteger(quantidade) || quantidade < 0) {
        alert("Informe uma quantidade inteira igual ou maior que zero.");
        return false;
    }

    const precoCusto = converterParaCentavos(novoPrecoCusto.value);
    const precoVenda = converterParaCentavos(novoPrecoVenda.value);

    if (precoCusto <= 0 || precoVenda <= 0) {
        alert("Os preços de custo e venda devem ser maiores que zero.");
        return false;
    }

    return true;
}

// Adiciona o evento de input para formatar os campos de preço
novoPrecoCusto.addEventListener("input", () => {
    formatarMoeda(novoPrecoCusto);
});

novoPrecoVenda.addEventListener("input", () => {
    formatarMoeda(novoPrecoVenda);
});

// Função para limitar a posição da imagem dentro da área de recorte
function limitarPosicaoImagem() {
    const larguraArea = areaRecorte.clientWidth;
    const alturaArea = areaRecorte.clientHeight;

    const larguraImagem = imagemRecorte.offsetWidth;
    const alturaImagem = imagemRecorte.offsetHeight;

    posicaoX = Math.min(
        0,
        Math.max(larguraArea - larguraImagem, posicaoX)
    );

    posicaoY = Math.min(
        0,
        Math.max(alturaArea - alturaImagem, posicaoY)
    );

    imagemRecorte.style.left = `${posicaoX}px`;
    imagemRecorte.style.top = `${posicaoY}px`;
}

// Preencher o filtro de tipos com os tipos únicos dos produtos
function preencherFiltroTipos() {
    const tipos = [...new Set(produtos.map(produto => produto.produto))];

    tipos.sort((a, b) => a.localeCompare(b));

    tipos.forEach(tipo => {
        const opcao = document.createElement("option");

        opcao.value = tipo;
        opcao.textContent = tipo;

        filtroProduto.appendChild(opcao);
    });
}

// Função para obter valores únicos de um campo específico em uma lista de objetos
function obterValoresUnicos(lista, campo) {
    const valores = [...new Set(lista.map(produto => produto[campo]))];

    valores.sort((a, b) => String(a).localeCompare(String(b)));

    return valores;
}

// Função para atualizar as opções de um filtro com base nos valores fornecidos
function atualizarOpcoesFiltro(filtro, valores, textoPadrao) {
    const valorSelecionado = filtro.value;

    filtro.innerHTML = "";

    const opcaoPadrao = document.createElement("option");
    opcaoPadrao.value = "";
    opcaoPadrao.textContent = textoPadrao;

    filtro.appendChild(opcaoPadrao);

    valores.forEach(valor => {
        const opcao = document.createElement("option");

        opcao.value = String(valor);
        opcao.textContent = String(valor);

        filtro.appendChild(opcao);
    });

    const selecaoContinuaValida = valores.some(
        valor => String(valor) === valorSelecionado
    );

    filtro.value = selecaoContinuaValida ? valorSelecionado : "";
}

// Função para filtrar produtos com base nos critérios selecionados
function filtrarProdutosPorCriterios(ignorarFiltro = "") {
    const tipoSelecionado =
        ignorarFiltro === "tipo" ? "" : filtroProduto.value;

    const marcaSelecionada =
        ignorarFiltro === "marca" ? "" : filtroMarca.value;

    const tamanhoSelecionado =
        ignorarFiltro === "tamanho" ? "" : filtroTamanho.value;

    const corSelecionada =
        ignorarFiltro === "cor" ? "" : filtroCor.value;

    return produtos.filter(produto => {
        const correspondeTipo =
            tipoSelecionado === "" || produto.produto === tipoSelecionado;

        const correspondeMarca =
            marcaSelecionada === "" || produto.marca === marcaSelecionada;

        const correspondeTamanho =
            tamanhoSelecionado === "" || produto.tamanho === tamanhoSelecionado;

        const correspondeCor =
            corSelecionada === "" || produto.cor === corSelecionada;

        return correspondeTipo && correspondeMarca && correspondeTamanho && correspondeCor;
    });
}

// Atualizar os filtros com base nos produtos filtrados
function atualizarFiltros() {
    const tiposDisponiveis = obterValoresUnicos(
        filtrarProdutosPorCriterios("tipo"),
        "produto"
    );

    const marcasDisponiveis = obterValoresUnicos(
        filtrarProdutosPorCriterios("marca"),
        "marca"
    );

    const tamanhosDisponiveis = obterValoresUnicos(
        filtrarProdutosPorCriterios("tamanho"),
        "tamanho"
    );

    const coresDisponiveis = obterValoresUnicos(
        filtrarProdutosPorCriterios("cor"),
        "cor"
    );

    atualizarOpcoesFiltro(
        filtroProduto,
        tiposDisponiveis,
        "Todos os tipos"
    );

    atualizarOpcoesFiltro(
        filtroMarca,
        marcasDisponiveis,
        "Todas as marcas"
    );

    atualizarOpcoesFiltro(
        filtroTamanho,
        tamanhosDisponiveis,
        "Todos os tamanhos"
    );

    atualizarOpcoesFiltro(
        filtroCor,
        coresDisponiveis,
        "Todas as cores"
    );
}

// Preencher o filtro de marcas com as marcas únicas dos produtos
function preencherFiltroMarcas() {
    const marcas = [...new Set(produtos.map(produto => produto.marca))];

    marcas.sort((a, b) => a.localeCompare(b));

    marcas.forEach(marca => {
        const opcao = document.createElement("option");

        opcao.value = marca;
        opcao.textContent = marca;

        filtroMarca.appendChild(opcao);
    });
}

// Preencher o filtro de tamanhos com os tamanhos únicos dos produtos
function preencherFiltroTamanhos() {
    const tamanhos = [...new Set(produtos.map(produto => produto.tamanho))];

    tamanhos.sort((a, b) => a.localeCompare(b));

    tamanhos.forEach(tamanho => {
        const opcao = document.createElement("option");

        opcao.value = tamanho;
        opcao.textContent = tamanho;

        filtroTamanho.appendChild(opcao);
    });
}

// Abrir o modal com os dados do produto selecionado
function abrirModal(produto) {
    produtoSelecionado = produto;
    modalNome.textContent = produto.produto;
    // Atualizar situação do estoque
    if (produto.quantidade > 0) {
        statusEstoque.textContent = "Em estoque";
        statusEstoque.className = "status-estoque disponivel";
    } else {
        statusEstoque.textContent = "Sem estoque";
        statusEstoque.className = "status-estoque esgotado";
    }
    modalFoto.src = produto.foto;
    modalFoto.alt = produto.produto;

    const informacoes = [
        ["Código", produto.codigo],
        ["Marca", produto.marca],
        ["Tamanho", produto.tamanho],
        ["Cor", produto.cor],
        ["Quantidade", produto.quantidade],
        ["Preço de custo", (produto.precoCusto / 100).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        })],

        ["Preço de venda", (produto.precoVenda / 100).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        })]
    ];

    modalDetalhes.innerHTML = "";

    informacoes.forEach(([campo, valor]) => {
        const linha = document.createElement("div");
        linha.classList.add("linha-detalhe");

        const nomeCampo = document.createElement("span");
        nomeCampo.classList.add("nome-campo");
        nomeCampo.textContent = campo;

        const valorCampo = document.createElement("span");
        valorCampo.classList.add("valor-campo");
        valorCampo.textContent = valor;

        linha.appendChild(nomeCampo);
        linha.appendChild(valorCampo);

        modalDetalhes.appendChild(linha);
    });

    // Atualizar o histórico do produto
    exibirHistorico(produto);

    // Abrir a janela modal
    modalProduto.showModal();
}

// Registrar movimentação de estoque
function registrarMovimentacao(produto) {

    const tipo = tipoMovimentacao.value;
    const quantidade = Number(quantidadeMovimentacao.value);
    const observacao = observacaoMovimentacao.value.trim();

    // Validar a quantidade
    if (!Number.isInteger(quantidade) || quantidade <= 0) {
        alert("Informe uma quantidade inteira maior que zero.");
        return;
    }

    // Guardar o saldo atual
    const saldoAnterior = produto.quantidade;

    // Calcular o novo saldo
    let novoSaldo;

    if (tipo === "entrada") {
        novoSaldo = saldoAnterior + quantidade;
    } else {
        novoSaldo = saldoAnterior - quantidade;
    }

    // Impedir estoque negativo
    if (novoSaldo < 0) {
        alert("Estoque insuficiente para realizar essa saída.");
        return;
    }

    // Atualizar a quantidade do produto
    produto.quantidade = novoSaldo;

    // Criar o registro da movimentação
    const movimentacao = {
        idProduto: produto.id,
        tipo: tipo,
        quantidade: quantidade,
        saldoAnterior: saldoAnterior,
        saldoPosterior: novoSaldo,
        observacao: observacao,
        data: new Date().toISOString()
    };

    // Adicionar ao histórico
    movimentacoes.push(movimentacao);

    alert("Movimentação registrada com sucesso!");

    console.log("Histórico de movimentações:", movimentacoes);

    // Limpar os campos
    quantidadeMovimentacao.value = "";
    observacaoMovimentacao.value = "";

    // Atualizar a apresentação dos produtos
    exibirProdutos();

    // Atualizar os detalhes do modal
    abrirModal(produto);
}

// Exibir as três últimas movimentações do produto
function exibirHistorico(produto) {

    // Filtrar movimentações do produto selecionado
    const historicoProduto = movimentacoes.filter(movimentacao =>
        movimentacao.idProduto === produto.id
    );

    // Ordenar da mais recente para a mais antiga
    historicoProduto.sort((a, b) =>
        new Date(b.data) - new Date(a.data)
    );

    // Selecionar apenas as três últimas
    const ultimasMovimentacoes = historicoProduto.slice(0, 3);

    // Limpar o histórico anterior
    historicoMovimentacoes.innerHTML = "";

    // Verificar se existem movimentações
    if (ultimasMovimentacoes.length === 0) {
        historicoMovimentacoes.textContent =
            "Nenhuma movimentação registrada.";
        return;
    }

    // Criar um cartão para cada movimentação
    ultimasMovimentacoes.forEach(movimentacao => {

        const item = document.createElement("div");
        item.classList.add("item-historico");
        item.classList.add(movimentacao.tipo);

        // Data e hora
        const data = document.createElement("div");
        data.classList.add("data-historico");

        data.textContent = new Date(movimentacao.data)
            .toLocaleString("pt-BR");

        // Tipo de movimentação
        const tipo = document.createElement("div");
        tipo.classList.add("tipo-historico");

        const sinal = movimentacao.tipo === "entrada" ? "+" : "-";

        tipo.textContent =
            `${movimentacao.tipo.toUpperCase()} ${sinal}${movimentacao.quantidade}`;

        // Detalhes do saldo
        const detalhes = document.createElement("div");
        detalhes.classList.add("detalhes-historico");

        detalhes.textContent =
            `Saldo anterior: ${movimentacao.saldoAnterior} | ` +
            `Saldo atual: ${movimentacao.saldoPosterior}`;

        // Observação
        item.appendChild(data);
        item.appendChild(tipo);
        item.appendChild(detalhes);

        if (movimentacao.observacao) {

            const observacao = document.createElement("div");
            observacao.classList.add("observacao-historico");

            observacao.textContent =
                `Observação: ${movimentacao.observacao}`;

            item.appendChild(observacao);
        }

        historicoMovimentacoes.appendChild(item);
    });
}

// Abrir o modal de novo produto ao clicar no botão
botaoAdicionarProduto.addEventListener("click", () => {
    modalNovoProduto.showModal();
});

// Fechar o modal de novo produto ao clicar no botão
botaoFecharNovoProduto.addEventListener("click", () => {
    modalNovoProduto.close();
});

// Fechar o modal de novo produto ao clicar fora da janela
modalNovoProduto.addEventListener("click", (evento) => {
    if (evento.target === modalNovoProduto) {
        modalNovoProduto.close();
    }
});

// Atualizar o zoom da foto ao mover o controle deslizante
zoomFoto.addEventListener("input", () => {
    const centroX = posicaoX + imagemRecorte.offsetWidth / 2;
    const centroY = posicaoY + imagemRecorte.offsetHeight / 2;

    zoomAtual = Number(zoomFoto.value);

    atualizarImagemRecorte(false);

    posicaoX = centroX - imagemRecorte.offsetWidth / 2;
    posicaoY = centroY - imagemRecorte.offsetHeight / 2;

    limitarPosicaoImagem();
});

// Girar a foto em 90 graus ao clicar no botão
botaoGirar90.addEventListener("click", () => {
    rotacaoTotal += 90;

    if (rotacaoTotal >= 360) {
        rotacaoTotal -= 360;
    }

    atualizarImagemRecorte();
});

// Atualizar o zoom da foto ao usar a roda do mouse
areaRecorte.addEventListener("wheel", (evento) => {
    evento.preventDefault();

    let novoZoom = zoomAtual;

    if (evento.deltaY < 0) {
        novoZoom += 0.1;
    } else {
        novoZoom -= 0.1;
    }

    novoZoom = Math.max(1, Math.min(3, novoZoom));

    zoomAtual = Number(novoZoom.toFixed(2));
    zoomFoto.value = zoomAtual;

    atualizarImagemRecorte(false);
}, { passive: false });


// Calcula a distância entre dois ponteiros
function calcularDistanciaPonteiros() {
    const ponteiros = [...ponteirosAtivos.values()];

    const diferencaX = ponteiros[0].x - ponteiros[1].x;
    const diferencaY = ponteiros[0].y - ponteiros[1].y;

    return Math.sqrt(
        diferencaX ** 2 + diferencaY ** 2
    );
}

// Registrar quando um dedo ou ponteiro toca a área
areaRecorte.addEventListener("pointerdown", (evento) => {
    ponteirosAtivos.set(evento.pointerId, {
        x: evento.clientX,
        y: evento.clientY
    });

    areaRecorte.setPointerCapture(evento.pointerId);

    if (ponteirosAtivos.size === 1) {
        arrastandoFoto = true;

        inicioArrasteX = evento.clientX - posicaoX;
        inicioArrasteY = evento.clientY - posicaoY;
    }

    if (ponteirosAtivos.size === 2) {
        arrastandoFoto = false;

        // Registrar distância e zoom iniciais
        distanciaInicialPinch = calcularDistanciaPonteiros();
        zoomInicialPinch = zoomAtual;

        // Registrar ângulo e rotação iniciais
        anguloInicialPinch = calcularAnguloPonteiros();
        rotacaoInicialPinch = rotacaoTotal + Number(rotacaoFoto.value);

        // Registrar ponto médio inicial dos dedos
        const pontoMedio = calcularPontoMedioPonteiros();
        const limitesArea = areaRecorte.getBoundingClientRect();

        pontoInicialPinchX = pontoMedio.x - limitesArea.left;
        pontoInicialPinchY = pontoMedio.y - limitesArea.top;

        // Registrar centro inicial da imagem
        centroInicialImagemX = posicaoX + imagemRecorte.offsetWidth / 2;
        centroInicialImagemY = posicaoY + imagemRecorte.offsetHeight / 2;
    }
});

// Calcula o ângulo formado pela linha entre os dois dedos
function calcularAnguloPonteiros() {
    const ponteiros = [...ponteirosAtivos.values()];

    const diferencaX = ponteiros[1].x - ponteiros[0].x;
    const diferencaY = ponteiros[1].y - ponteiros[0].y;

    return Math.atan2(diferencaY, diferencaX);
}

// Calcula o ponto médio entre os dois dedos
function calcularPontoMedioPonteiros() {
    const ponteiros = [...ponteirosAtivos.values()];

    return {
        x: (ponteiros[0].x + ponteiros[1].x) / 2,
        y: (ponteiros[0].y + ponteiros[1].y) / 2
    };
}

// Acompanhar o movimento dos dedos
areaRecorte.addEventListener("pointermove", (evento) => {
    if (!ponteirosAtivos.has(evento.pointerId)) {
        return;
    }

    ponteirosAtivos.set(evento.pointerId, {
        x: evento.clientX,
        y: evento.clientY
    });

    if (ponteirosAtivos.size === 1 && arrastandoFoto) {
        posicaoX = evento.clientX - inicioArrasteX;
        posicaoY = evento.clientY - inicioArrasteY;

        limitarPosicaoImagem();
    }
    
    if (ponteirosAtivos.size === 2) {
        // 1. Calcular o novo zoom
        const distanciaAtual = calcularDistanciaPonteiros();

        const proporcao = distanciaAtual / distanciaInicialPinch;

        let novoZoom = zoomInicialPinch * proporcao;

        novoZoom = Math.max(1, Math.min(3, novoZoom));

        zoomAtual = Number(novoZoom.toFixed(2));
        zoomFoto.value = zoomAtual;

        // 2. Calcular a rotação
        const anguloAtual = calcularAnguloPonteiros();

        let diferencaAngulo = anguloAtual - anguloInicialPinch;

        // Evitar saltos ao atravessar o limite de -180° e 180°
        if (diferencaAngulo > Math.PI) {
            diferencaAngulo -= 2 * Math.PI;
        } else if (diferencaAngulo < -Math.PI) {
            diferencaAngulo += 2 * Math.PI;
        }

        const diferencaGraus = diferencaAngulo * 180 / Math.PI;

        const inclinacao = Number(rotacaoFoto.value);

        rotacaoTotal =
            rotacaoInicialPinch + diferencaGraus - inclinacao;

        // 3. Calcular o novo ponto médio entre os dedos
        const pontoMedio = calcularPontoMedioPonteiros();
        const limitesArea = areaRecorte.getBoundingClientRect();

        const pontoAtualX = pontoMedio.x - limitesArea.left;
        const pontoAtualY = pontoMedio.y - limitesArea.top;

        // 4. Calcular a posição da imagem em relação ao ponto inicial
        const vetorX = centroInicialImagemX - pontoInicialPinchX;
        const vetorY = centroInicialImagemY - pontoInicialPinchY;

        const escala = zoomAtual / zoomInicialPinch;

        const cos = Math.cos(diferencaAngulo);
        const sin = Math.sin(diferencaAngulo);

        const novoCentroX =
            pontoAtualX + escala * (vetorX * cos - vetorY * sin);

        const novoCentroY =
            pontoAtualY + escala * (vetorX * sin + vetorY * cos);

        // 5. Atualizar tamanho e rotação sem centralizar
        atualizarImagemRecorte(false);

        // 6. Posicionar a imagem usando o novo centro calculado
        posicaoX = novoCentroX - imagemRecorte.offsetWidth / 2;
        posicaoY = novoCentroY - imagemRecorte.offsetHeight / 2;

        limitarPosicaoImagem();
    }

});

// Registrar quando um dedo deixa a área
function finalizarPonteiro(evento) {
    ponteirosAtivos.delete(evento.pointerId);

    if (ponteirosAtivos.size === 1) {
        const ponteiro = [...ponteirosAtivos.values()][0];

        arrastandoFoto = true;

        inicioArrasteX = ponteiro.x - posicaoX;
        inicioArrasteY = ponteiro.y - posicaoY;
    } else {
        arrastandoFoto = false;
    }
}

areaRecorte.addEventListener("pointerup", finalizarPonteiro);
areaRecorte.addEventListener("pointercancel", finalizarPonteiro);


// Atualizar a rotação da foto ao mover o controle deslizante
rotacaoFoto.addEventListener("input", () => {
    const centroX = posicaoX + imagemRecorte.offsetWidth / 2;
    const centroY = posicaoY + imagemRecorte.offsetHeight / 2;

    const angulo = Number(rotacaoFoto.value);
    valorRotacao.textContent = `${angulo}°`;

    atualizarImagemRecorte(false);

    posicaoX = centroX - imagemRecorte.offsetWidth / 2;
    posicaoY = centroY - imagemRecorte.offsetHeight / 2;

    limitarPosicaoImagem();
});

// Aplicar o recorte da imagem ao clicar no botão
botaoAplicarRecorte.addEventListener("click", async () => {
    const imagemGerada = await gerarImagemRecortada();

    if (!imagemGerada) {
        alert("Não foi possível gerar o recorte da imagem.");
        return;
    }

    fotoRecortada = imagemGerada;

    const urlPreview = URL.createObjectURL(fotoRecortada);

    fotoPreviewRecorte.src = urlPreview;

    modalPreviewRecorte.showModal();
});

// Fechar o modal de pré-visualização ao clicar no botão
botaoRefazerRecorte.addEventListener("click", () => {
    fotoRecortada = null;
    modalPreviewRecorte.close();
});

// Confirmar o recorte da imagem ao clicar no botão
botaoConfirmarRecorte.addEventListener("click", () => {
    modalPreviewRecorte.close();
});

// Atualizar a pré-visualização da foto ao selecionar um arquivo
novoFoto.addEventListener("change", () => {
    const arquivoFoto = novoFoto.files[0];
        if (arquivoFoto && !arquivoFoto.type.startsWith("image/")) {
            alert("Selecione um arquivo de imagem válido.");
            novoFoto.value = "";
            previewFoto.src = "";
            previewFotoContainer.hidden = true;
            return;
    }

    if (arquivoFoto) {
        const urlImagem = URL.createObjectURL(arquivoFoto);

        imagemRecorte.onload = () => {
            editorFoto.hidden = false;

            const larguraArea = areaRecorte.clientWidth;
            const alturaArea = areaRecorte.clientHeight;

            escalaBase = Math.max(
                larguraArea / imagemRecorte.naturalWidth,
                alturaArea / imagemRecorte.naturalHeight
            );

            larguraImagemBase = imagemRecorte.naturalWidth * escalaBase;
            alturaImagemBase = imagemRecorte.naturalHeight * escalaBase;

            posicaoX = (larguraArea - larguraImagemBase) / 2;
            posicaoY = (alturaArea - alturaImagemBase) / 2;

            imagemRecorte.style.width = `${larguraImagemBase}px`;
            imagemRecorte.style.height = `${alturaImagemBase}px`;
            imagemRecorte.style.left = `${posicaoX}px`;
            imagemRecorte.style.top = `${posicaoY}px`;

            zoomFoto.value = 1;
        };

        imagemRecorte.src = urlImagem;
    } else {
        imagemRecorte.src = "";
        editorFoto.hidden = true;
    }
});

// Salvar o novo produto ao clicar no botão
botaoSalvarNovoProduto.addEventListener("click", () => {
    cadastrarNovoProduto();
});

// Fechar o modal de produto ao clicar no botão
botaoFecharModal.addEventListener("click", () => {
    modalProduto.close();
});

// Fechar o modal de produto ao clicar fora da janela
modalProduto.addEventListener("click", (evento) => {
    if (evento.target === modalProduto) {
        modalProduto.close();
    }
});

// Limpar o formulário de novo produto ao fechar o modal
modalNovoProduto.addEventListener("close", () => {
    limparFormularioNovoProduto();
});

// Registrar movimentação ao clicar no botão
botaoRegistrarMovimentacao.addEventListener("click", () => {

    if (produtoSelecionado !== null) {
        registrarMovimentacao(produtoSelecionado);
    }

});

// Filtrar produtos ao alterar o tipo selecionado
filtroProduto.addEventListener("change", () => {
    atualizarFiltros();
    exibirProdutos();
});


// Filtrar produtos ao alterar a marca selecionada
filtroMarca.addEventListener("change", () => {
    atualizarFiltros();
    exibirProdutos();
});

// Filtrar produtos ao alterar o tamanho selecionado
filtroTamanho.addEventListener("change", () => {
    atualizarFiltros();
    exibirProdutos();
});

// Filtrar produtos ao alterar a cor selecionada
filtroCor.addEventListener("change", () => {
    atualizarFiltros();
    exibirProdutos();
});

// Filtrar produtos ao alterar a ordenação selecionada
ordenacaoPreco.addEventListener("change", () => {
    exibirProdutos();
});

// Filtrar produtos ao alterar a opção de somente em estoque
somenteEmEstoque.addEventListener("change", () => {
    exibirProdutos();
});

// Função para calcular a escala necessária para que a imagem rotacionada caiba na área de recorte
function calcularEscalaRotacao(angulo) {
    const radianos = Math.abs(angulo) * Math.PI / 180;

    const larguraArea = areaRecorte.clientWidth;
    const alturaArea = areaRecorte.clientHeight;

    const largura = larguraImagemBase;
    const altura = alturaImagemBase;

    const larguraRotacionada =
        largura * Math.abs(Math.cos(radianos)) +
        altura * Math.abs(Math.sin(radianos));

    const alturaRotacionada =
        altura * Math.abs(Math.cos(radianos)) +
        largura * Math.abs(Math.sin(radianos));

    const escalaLargura = larguraArea / larguraRotacionada;
    const escalaAltura = alturaArea / alturaRotacionada;

    return Math.max(1, escalaLargura, escalaAltura);
}

// Atualizar a imagem de recorte ao alterar o zoom ou a rotação
function atualizarImagemRecorte(centralizar = true) {
    const inclinacao = Number(rotacaoFoto.value);
    const angulo = rotacaoTotal + inclinacao;

    const fatorRotacao = calcularEscalaRotacao(angulo);
    const escalaFinal = escalaBase * fatorRotacao * zoomAtual;

    const larguraImagem = imagemRecorte.naturalWidth * escalaFinal;
    const alturaImagem = imagemRecorte.naturalHeight * escalaFinal;

    imagemRecorte.style.width = `${larguraImagem}px`;
    imagemRecorte.style.height = `${alturaImagem}px`;
    imagemRecorte.style.transform = `rotate(${angulo}deg)`;

    if (centralizar) {
        posicaoX = (areaRecorte.clientWidth - larguraImagem) / 2;
        posicaoY = (areaRecorte.clientHeight - alturaImagem) / 2;
    }

    imagemRecorte.style.left = `${posicaoX}px`;
    imagemRecorte.style.top = `${posicaoY}px`;
}

// Gerar a imagem recortada com proporção 4:5 e rotação aplicada
function gerarImagemRecortada() {
    const canvas = document.createElement("canvas");

    // Dimensões da imagem final: proporção 4:5
    canvas.width = 800;
    canvas.height = 1000;

    const contexto = canvas.getContext("2d");

    // Fator de conversão entre a área de recorte e o Canvas
    const fator = canvas.width / areaRecorte.clientWidth;

    // Dimensões atuais da imagem
    const largura = parseFloat(imagemRecorte.style.width);
    const altura = parseFloat(imagemRecorte.style.height);

    // Centro da imagem dentro da área de recorte
    const centroX = posicaoX + largura / 2;
    const centroY = posicaoY + altura / 2;

    // Ângulo total de rotação
    const angulo = rotacaoTotal + Number(rotacaoFoto.value);

    contexto.translate(canvas.width / 2, canvas.height / 2);

    contexto.translate(
        (centroX - areaRecorte.clientWidth / 2) * fator,
        (centroY - areaRecorte.clientHeight / 2) * fator
    );    contexto.rotate(angulo * Math.PI / 180);

    contexto.drawImage(
        imagemRecorte,
        -largura * fator / 2,
        -altura * fator / 2,
        largura * fator,
        altura * fator
    );

    // Gerar a imagem final em JPEG
    return new Promise(resolve => {
        canvas.toBlob(resolve, "image/jpeg", 0.90);
    });
}

// Criar os cards
function exibirProdutos() {
    listaProdutos.innerHTML = "";

    const tipoSelecionado = filtroProduto.value;
    const marcaSelecionada = filtroMarca.value;
    const tamanhoSelecionado = filtroTamanho.value;
    const corSelecionada = filtroCor.value;

    const produtosFiltrados = produtos.filter(produto => {
        const correspondeEstoque =
            !somenteEmEstoque.checked || produto.quantidade > 0;
        const correspondeTipo =
            tipoSelecionado === "" || produto.produto === tipoSelecionado;

        const correspondeMarca =
            marcaSelecionada === "" || produto.marca === marcaSelecionada;

        const correspondeTamanho =
        tamanhoSelecionado === "" || produto.tamanho === tamanhoSelecionado;

        const correspondeCor =
        corSelecionada === "" || produto.cor === corSelecionada;

        return correspondeTipo && correspondeMarca && correspondeTamanho && correspondeCor && correspondeEstoque;
    });

    const produtosOrdenados = [...produtosFiltrados];

    if (ordenacaoPreco.value === "menor") {
        produtosOrdenados.sort((a, b) => a.precoVenda - b.precoVenda);
    } else if (ordenacaoPreco.value === "maior") {
        produtosOrdenados.sort((a, b) => b.precoVenda - a.precoVenda);
    }

    produtosOrdenados.forEach(produto => {
        const card = document.createElement("div");

        card.classList.add("card-produto");

        card.addEventListener("click", () => {
            abrirModal(produto);
        });

        card.innerHTML = `
            <img src="${produto.foto}" alt="${produto.produto}">

            <div class="card-info">
                <h3>${produto.produto}</h3>
                <p>${produto.marca}</p>
                <p>Tamanho: ${produto.tamanho}</p>
                <p>Cor: ${produto.cor}</p>
                <p>Quantidade: ${produto.quantidade}</p>
                <strong>${(produto.precoVenda / 100).toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL"
                })}</strong>
            </div>
        `;

        listaProdutos.appendChild(card);
    });
}

// Executar a exibição
exibirProdutos();

// TESTE: leitura da planilha Excel

async function testarLeituraExcel() {
    const resposta = await fetch("estoque.xlsx");

    const dadosArquivo = await resposta.arrayBuffer();

    const workbook = XLSX.read(dadosArquivo, {
        type: "array"
    });

    const primeiraAba = workbook.Sheets[workbook.SheetNames[0]];

    const dados = XLSX.utils.sheet_to_json(primeiraAba);

    // Transformar os dados da planilha em produtos
    produtos = dados.map((linha, indice) => ({
        id: indice + 1,
        codigo: linha["Código"],
        produto: linha["Produto"],
        marca: linha["Marca"],
        tamanho: linha["Tamanho"],
        cor: linha["Cor"],
        quantidade: Number(linha["Quantidade"]),
        precoCusto: Math.round(Number(linha["Preço custo"]) * 100),
        precoVenda: Math.round(Number(linha["Preço venda"]) * 100),

        foto: `fotos/imagem${String(indice + 1).padStart(3, "0")}.jpg`
    }));

    console.log("Produtos carregados:", produtos.length);

    // Preencher os filtros com os valores únicos
    atualizarFiltros();

    // Exibir os produtos na tela
    exibirProdutos();
}

testarLeituraExcel();