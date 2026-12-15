
let produtos = [];

let movimentacoes = [];

let produtoSelecionado = null;

// Elemento de filtros
const filtroProduto = document.getElementById("filtro-produto");
const filtroMarca = document.getElementById("filtro-marca");
const filtroTamanho = document.getElementById("filtro-tamanho");
const filtroCor = document.getElementById("filtro-cor");

// Elemento de ordenação
const ordenacaoPreco = document.getElementById("ordenacao-preco");

// Elemento onde os produtos serão exibidos
const listaProdutos = document.getElementById("lista-produtos");

// Elementos do modal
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
        ["Preço de custo", `R$ ${produto.precoCusto.toFixed(2).replace(".", ",")}`],
        ["Preço de venda", `R$ ${produto.precoVenda.toFixed(2).replace(".", ",")}`]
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

// Fechar o modal
botaoFecharModal.addEventListener("click", () => {
    modalProduto.close();
});

// Fechar o modal ao clicar fora da janela
modalProduto.addEventListener("click", (evento) => {
    if (evento.target === modalProduto) {
        modalProduto.close();
    }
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

// Criar os cards
function exibirProdutos() {
    listaProdutos.innerHTML = "";

    const tipoSelecionado = filtroProduto.value;
    const marcaSelecionada = filtroMarca.value;
    const tamanhoSelecionado = filtroTamanho.value;
    const corSelecionada = filtroCor.value;

    const produtosFiltrados = produtos.filter(produto => {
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
                <strong>R$ ${produto.precoVenda.toFixed(2).replace(".", ",")}</strong>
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
        precoCusto: Number(linha["Preço custo"]),
        precoVenda: Number(linha["Preço venda"]),

        foto: `fotos/imagem${String(indice + 1).padStart(3, "0")}.jpg`
    }));

    console.log("Produtos carregados:", produtos.length);

    // Preencher os filtros com os valores únicos
    atualizarFiltros();

    // Exibir os produtos na tela
    exibirProdutos();
}

testarLeituraExcel();