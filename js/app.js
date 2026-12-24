import { supabase } from "./supabase.js";

let produtos = [];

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
const novopreco_custo = document.getElementById("novo-preco-custo");
const novopreco_venda = document.getElementById("novo-preco-venda");

// Elemento do modal de edição de foto
const modalEditorFoto = document.getElementById("modal-editor-foto");
const areaRecorte = document.getElementById("area-recorte");
const imagemRecorte = document.getElementById("imagem-recorte");
const zoomFoto = document.getElementById("zoom-foto");
const novoFotoPreview = document.getElementById("novo-foto-preview");
const botaoCancelarEditorFoto = document.getElementById("cancelar-editor-foto");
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
let contextoEditor = "cadastro";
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

// Elementos do modal de edição de produto
const modalEditarProduto = document.getElementById("modal-editar-produto");
const botaoAbrirEditarProduto = document.getElementById("abrir-editar-produto");
const botaoFecharEditarProduto = document.getElementById("fechar-editar-produto");
const botaoSalvarEditarProduto = document.getElementById("salvar-editar-produto");
const editarCodigo = document.getElementById("editar-codigo");
const editarProduto = document.getElementById("editar-produto");
const editarMarca = document.getElementById("editar-marca");
const editarTamanho = document.getElementById("editar-tamanho");
const editarCor = document.getElementById("editar-cor");
const editarPrecoCusto = document.getElementById("editar-preco-custo");
const editarPrecoVenda = document.getElementById("editar-preco-venda");
const editarFoto = document.getElementById("editar-foto");
const editarFotoPreview = document.getElementById("editar-foto-preview");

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

    novopreco_custo.value = "R$ 0,00";
    novopreco_venda.value = "R$ 0,00";

    novoFoto.value = "";
    fotoRecortada = null;
    imagemRecorte.src = "";
    zoomFoto.value = 1;

    novoFotoPreview.src = "";
    novoFotoPreview.hidden = true;
}

// Função para cadastrar um novo produto
async function cadastrarNovoProduto() {
    if (!validarProduto({
        campos: [
            novoCodigo,
            novoProduto,
            novoMarca,
            novoTamanho,
            novoCor,
            novopreco_custo,
            novopreco_venda
        ],
        precoCusto: novopreco_custo,
        precoVenda: novopreco_venda
    })) {
        return;
    }
        
    const produto = {
        codigo: novoCodigo.value.trim(),
        produto: novoProduto.value.trim().toUpperCase(),
        marca: novoMarca.value.trim().toUpperCase(),
        tamanho: novoTamanho.value.trim().toUpperCase(),
        cor: novoCor.value.trim().toUpperCase(),
        preco_custo: converterParaCentavos(novopreco_custo.value),
        preco_venda: converterParaCentavos(novopreco_venda.value),
        foto_path: null
    };

    const { data, error } = await supabase
        .from("produtos")
        .insert(produto)
        .select()
        .single();

    if (error) {
        console.error("Erro ao cadastrar produtos:", error);
        alert("Não foi possível cadastrar o produto. Tente novamente.");
        return;
    }

    const produtoCriado = data;

    //upload da foto, se houver
    const arquivoFoto = novoFoto.files[0];
    const blobFoto = fotoRecortada 
        ? fotoRecortada
        : arquivoFoto 
            ? await converterParaJpeg(arquivoFoto)
            : null;

    if (blobFoto) {
        const caminho = `produtos/${produtoCriado.id}.jpg`;

        const { error: uploadError } = await supabase.storage
        .from("produtos-fotos")
        .upload(caminho, blobFoto, { upsert: true, contentType: "image/jpeg" });

        if(uploadError) {
            console.error("Erro no upload da foto:", uploadError);
            alert("Produto cadastrado, mas a foto não foi enviada.");
        } else {
            const { error: updateError} = await supabase
            .from("produtos")
            .update({ foto_path: caminho })
            .eq("id", produtoCriado.id);

            if(updateError) {
                console.error("Erro ao salvar foto_path:", updateError);
            }
        }
    }

    alert("Produto cadastrado com sucesso!");
    
    limparFormularioNovoProduto();
    novoCodigo.focus();

    await carregarProdutos();
}

// Função para gerar a URL para a foto
function obterUrlPublicaFoto(fotoPath) {
    if (!fotoPath) return "";
    
    const { data } = supabase.storage
        .from("produtos-fotos")
        .getPublicUrl(fotoPath);
    
    return `${data.publicUrl}?v=${Date.now()}`;
}

// Função para validar os campos obrigatórios do novo produto e de edição
function validarProduto({ campos, quantidade = null, precoCusto, precoVenda }) {
    const algumCampoVazio = campos.some(
        campo => campo.value.trim() === ""
    );

    if (algumCampoVazio) {
        alert("Preencha todos os campos obrigatórios.");
        return false;
    }
    
    const custo = converterParaCentavos(precoCusto.value);
    const venda = converterParaCentavos(precoVenda.value);

    if (custo <= 0 || venda <= 0) {
        alert("Os preços de custo e venda devem ser maiores que zero.");
        return false;
    }

    return true;
}

// Função para abrir modal de edição de produto preenchido
function abrirModalEditarProduto(produto) {
    editarCodigo.value = produto.codigo || "";
    editarProduto.value = produto.produto || "";
    editarMarca.value = produto.marca || "";
    editarTamanho.value = produto.tamanho || "";
    editarCor.value = produto.cor || "";
    editarPrecoCusto.value = (produto.preco_custo / 100).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
    editarPrecoVenda.value = (produto.preco_venda / 100).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

    const urlAtual = obterUrlPublicaFoto(produto.foto_path);
    editarFotoPreview.src = urlAtual;
    editarFotoPreview.hidden = !urlAtual;

    modalEditarProduto.showModal();
}

// Adiciona o evento de input para formatar os campos de preço
novopreco_custo.addEventListener("input", () => {
    formatarMoeda(novopreco_custo);
});

novopreco_venda.addEventListener("input", () => {
    formatarMoeda(novopreco_venda);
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

// Abrir o modal com os dados do produto selecionado
async function abrirModal(produto) {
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
    modalFoto.src = obterUrlPublicaFoto(produto.foto_path);
    modalFoto.alt = produto.produto;

    const informacoes = [
        ["Código", produto.codigo],
        ["Marca", produto.marca],
        ["Tamanho", produto.tamanho],
        ["Cor", produto.cor],
        ["Quantidade", produto.quantidade],
        ["Preço de custo", (produto.preco_custo / 100).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        })],

        ["Preço de venda", (produto.preco_venda / 100).toLocaleString("pt-BR", {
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
    await exibirHistorico(produto);

    // Abrir a janela modal
    modalProduto.showModal();
}

// Registrar movimentação de estoque
async function registrarMovimentacao(produto) {

    const tipo = tipoMovimentacao.value.toUpperCase();
    const quantidade = Number(quantidadeMovimentacao.value);
    const observacao = observacaoMovimentacao.value.trim();

    // Validar a quantidade
    if (!Number.isInteger(quantidade) || quantidade <= 0) {
        alert("Informe uma quantidade inteira maior que zero.");
        return;
    }

    const { data, error } = await supabase.rpc("registrar_movimentacao", {
        p_produto_id: produto.id,
        p_tipo: tipo,
        p_quantidade: quantidade,
        p_observacao: observacao || null
    });

    if (error) {
        console.error("Erro ao registrar movimentação:", error);
        alert("Não foi possível registrar a movimentação. Tente novamente.");
        return;
    }

    // `data` é o novo saldo retornado pela função

    alert("Movimentação registrada com sucesso!");

    // Limpar os campos
    quantidadeMovimentacao.value = "";
    observacaoMovimentacao.value = "";

    // Atualizar a apresentação dos produtos
    await carregarProdutos(); // recarrega do banco

    // Atualizar os detalhes do modal
    modalProduto.close()
}

// Função para salvar edição de produto
async function salvarEditarProduto() {
    if (!validarProduto({
        campos: [
            editarCodigo,
            editarProduto,
            editarMarca,
            editarTamanho,
            editarCor,
            editarPrecoCusto,
            editarPrecoVenda
        ],
        precoCusto: editarPrecoCusto,
        precoVenda: editarPrecoVenda
    })) {
        return;
    }

    const alteracoes = {
        codigo: editarCodigo.value.trim(),
        produto: editarProduto.value.trim().toUpperCase(),
        marca: editarMarca.value.trim().toUpperCase(),
        tamanho: editarTamanho.value.trim().toUpperCase(),
        cor: editarCor.value.trim().toUpperCase(),
        preco_custo: converterParaCentavos(editarPrecoCusto.value),
        preco_venda: converterParaCentavos(editarPrecoVenda.value)
    };

    if (fotoRecortada) {
        const caminho = `produtos/${produtoSelecionado.id}.jpg`;

        const { error: uploadError } = await supabase.storage
            .from("produtos-fotos")
            .upload(caminho, fotoRecortada, { upsert: true, contentType: "image/jpeg" });

        if (uploadError) {
            console.error("Erro no upload da foto:", uploadError);
            alert("Não foi possível enviar a nova foto. Tente novamente.");
            return;
        }

        alteracoes.foto_path = caminho;
    }

    const { error } = await supabase
        .from("produtos")
        .update(alteracoes)
        .eq("id", produtoSelecionado.id);

    if (error) {
        console.error("Erro ao editar produto:", error);
        alert("Não foi possível salvar as alterações. Tente novamente.");
        return;
    }

    fotoRecortada = null;
    alert("Produto atualizado com sucesso!");
    modalEditarProduto.close();
    await carregarProdutos();
    modalProduto.close();
}

// Exibir as três últimas movimentações do produto
async function exibirHistorico(produto) {
    historicoMovimentacoes.textContent = "Carregando...";

    const { data, error } = await supabase
        .from("movimentacoes_estoque")
        .select("tipo, quantidade, saldo_anterior, saldo_posterior, observacao, criado_em")
        .eq("produto_id", produto.id)
        .order("criado_em", { ascending: false })
        .limit(3);

    if (error) {
        console.error("Erro ao carregar histórico:", error);
        historicoMovimentacoes.textContent = "Não foi possível carregar o histórico.";
        return;
    }

    // Limpar o histórico anterior
    historicoMovimentacoes.innerHTML = "";

    if(data.length === 0) {
        historicoMovimentacoes.textContent = "Nenhuma movimentação registrada.";
        return
    }

    data.forEach(movimentacao => {
        const item = document.createElement("div");
        item.classList.add("item-historico");
        item.classList.add(movimentacao.tipo.toLowerCase());

        const dataEl = document.createElement("div");
        dataEl.classList.add("data-historico");
        dataEl.textContent = new Date(movimentacao.criado_em).toLocaleDateString("pt-BR");

        const tipoEl = document.createElement("div");
        tipoEl.classList.add("tipo-historico");
        const sinal = movimentacao.tipo === "ENTRADA" ? "+" : "-";
        tipoEl.textContent = `${movimentacao.tipo} ${sinal}${movimentacao.quantidade}`;

        const detalhesEl = document.createElement("div");
        detalhesEl.classList.add("-detalhes-historico");
        detalhesEl.textContent =
            `Saldo anterior: ${movimentacao.saldo_anterior} | ` +
            `Saldo atual: ${movimentacao.saldo_posterior}`;
        
        item.appendChild(dataEl);
        item.appendChild(tipoEl);
        item.appendChild(detalhesEl);

        if (movimentacao.observacao) {
            const obsEl = document.createElement("div");
            obsEl.classList.add("observacao-historico");
            obsEl.textContent = `Observação: ${movimentacao.observacao}`;
            item.appendChild(obsEl);
        }
        
        historicoMovimentacoes.appendChild(item);
    })
}

// Calcular o ângulo formado pela linha entre os dois dedos
function calcularAnguloPonteiros() {
    const ponteiros = [...ponteirosAtivos.values()];

    const diferencaX = ponteiros[1].x - ponteiros[0].x;
    const diferencaY = ponteiros[1].y - ponteiros[0].y;

    return Math.atan2(diferencaY, diferencaX);
}

// Função para calcular o ponto médio entre os dois dedos
function calcularPontoMedioPonteiros() {
    const ponteiros = [...ponteirosAtivos.values()];

    return {
        x: (ponteiros[0].x + ponteiros[1].x) / 2,
        y: (ponteiros[0].y + ponteiros[1].y) / 2
    };
}

// Calcular a escala necessária para preencher a área de recorte, centralizar a imagem e resetar os controles de zoom e rotação
imagemRecorte.onload = () => {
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
    zoomAtual = 1;
    rotacaoFoto.value = 0;
    valorRotacao.textContent = "0°";
    rotacaoTotal = 0;
};

// Calcular a escala necessária para que a imagem rotacionada caiba na área de recorte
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

// Converter uma imagem (PNG/WebP) em JPEG
async function converterParaJpeg(blob) {
    const bitmap = await createImageBitmap(blob);

    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(bitmap, 0, 0);

    return new Promise(resolve => {
        canvas.toBlob(resolve, "image/jpeg", 0.90);
    });
}

// Calcular a distância entre dois ponteiros
function calcularDistanciaPonteiros() {
    const ponteiros = [...ponteirosAtivos.values()];

    const diferencaX = ponteiros[0].x - ponteiros[1].x;
    const diferencaY = ponteiros[0].y - ponteiros[1].y;

    return Math.sqrt(
        diferencaX ** 2 + diferencaY ** 2
    );
}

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

// Abrir o modal de edição de produto ao clicar o botão
botaoAbrirEditarProduto.addEventListener("click", () => {
    abrirModalEditarProduto(produtoSelecionado);
});

// Salva a edição do produto
botaoSalvarEditarProduto.addEventListener("click", salvarEditarProduto);

// Fechar o modal de edição de produto ao clicar no botão
botaoFecharEditarProduto.addEventListener("click", () => {
    modalEditarProduto.close();
});

// Fechar o modal de edição de produto ao clicar fora da janela
botaoSalvarEditarProduto.addEventListener("click", salvarEditarProduto);

modalEditarProduto.addEventListener("click", (evento) => {
    if (evento.target === modalEditarProduto) {
        modalEditarProduto.close();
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

    if (contextoEditor === "cadastro") {
        const urlPreview = URL.createObjectURL(fotoRecortada);
        novoFotoPreview.src = urlPreview;
        novoFotoPreview.hidden = false;
    } else {
        const urlPreview = URL.createObjectURL(fotoRecortada);
        editarFotoPreview.src = urlPreview;
        editarFotoPreview.hidden = false;
    }
        
    modalEditorFoto.close();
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

// Abrir o modal de edição de foto de novo produto
novoFoto.addEventListener("change", () => {
    const arquivoFoto = novoFoto.files[0];

    if (arquivoFoto && !arquivoFoto.type.startsWith("image/")) {
        alert("Selecione um arquivo de imagem válido.");
        novoFoto.value = "";
        return;
    }

    if (arquivoFoto) {
        contextoEditor = "cadastro";
        
        modalEditorFoto.showModal();

        imagemRecorte.src = URL.createObjectURL(arquivoFoto);
    }      
});

// Fechar o modal de edição de foto clicando no botão
botaoCancelarEditorFoto.addEventListener("click", () => {
    modalEditorFoto.close();
});

// Fechar o modal de edição de foto clicando fora do modal
modalEditorFoto.addEventListener("click", (evento) => {
    if (evento.target === modalEditorFoto) {
        modalEditorFoto.close();
    }
});

// Abrir o modal de edição de foto de edição de produto
editarFoto.addEventListener("change", () => {
    const arquivoFoto = editarFoto.files[0];

    if (arquivoFoto && !arquivoFoto.type.startsWith("image/")) {
        alert("Selecione um arquivo de imagem válido.");
        editarFoto.value = "";
        return;
    }

    if (arquivoFoto) {
        contextoEditor = "edicao";
        modalEditorFoto.showModal();
        imagemRecorte.src = URL.createObjectURL(arquivoFoto);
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
    carregarProdutos({
        apenasEmEstoque: somenteEmEstoque.checked,
        ordenacao: ordenacaoPreco.value || null
    });
});

// Filtrar produtos ao alterar a opção de somente em estoque
somenteEmEstoque.addEventListener("change", () => {
    carregarProdutos({
        apenasEmEstoque: somenteEmEstoque.checked,
        ordenacao: ordenacaoPreco.value || null
    });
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

    const produtosOrdenados = produtosFiltrados;

    produtosOrdenados.forEach(produto => {
        const card = document.createElement("div");

        card.classList.add("card-produto");

        card.addEventListener("click", () => {
            abrirModal(produto);
        });

        card.innerHTML = `
            <img src="${obterUrlPublicaFoto(produto.foto_path)}" alt="${produto.produto}">

            <div class="card-info">
                <h3>${produto.produto}</h3>
                <p>${produto.marca}</p>
                <p>Tamanho: ${produto.tamanho}</p>
                <p>Cor: ${produto.cor}</p>
                <p>Quantidade: ${produto.quantidade}</p>
                <strong>${(produto.preco_venda / 100).toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL"
                })}</strong>
            </div>
        `;

        listaProdutos.appendChild(card);
    });
}

// Cria função para exibir mensagem de erro ao carregar produtos
function exibirMensagemLista(texto) {
    listaProdutos.innerHTML = "";

    const p = document.createElement("p");
    p.classList.add("mensagem-lista");
    p.textContent = texto;

    listaProdutos.appendChild(p);
}

// Carregar produtos armazenados no Supabase

async function carregarProdutos({ apenasEmEstoque = false, ordenacao = null } = {}) {
    let query = supabase
        .from("produtos")
        .select("*");

    if (apenasEmEstoque) {
        query = query.gt("quantidade", 0);
    }

    if (ordenacao === "menor") {
        query = query.order("preco_venda", { ascending: true });
    } else if (ordenacao === "maior") {
        query = query.order("preco_venda", { ascending: false});
    }

    const { data, error } = await query;

    if (error) {
        console.error("Erro ao carregar produtos:", error);

        if (error.status === 401 || error.code === "PGRST301") {
            window.dispatchEvent(new CustomEvent("sessao-expirada"));
            return;
        }

        exibirMensagemLista(
            "Não foi possível carregar os produtos. Tente novamente."
        );
        return;
    }

    produtos = data;

    if (produtos.length === 0) {
        exibirMensagemLista("Nenhum produto cadastrado.");
        return;
    }

    atualizarFiltros();
    exibirProdutos();
}

carregarProdutos();
