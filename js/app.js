
let produtos = [];

let movimentacoes = [];

let produtoSelecionado = null;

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

// Criar os cards
function exibirProdutos() {
    listaProdutos.innerHTML = "";

    produtos.forEach(produto => {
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

    // Exibir os produtos na tela
    exibirProdutos();
}

testarLeituraExcel();