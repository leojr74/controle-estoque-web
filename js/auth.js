
import { supabase } from "./supabase.js";

// Elementos da tela
const telaLogin = document.getElementById("tela-login");
const appContainer = document.getElementById("app-container");

const formLogin = document.getElementById("form-login");
const campoEmail = document.getElementById("login-email");
const campoSenha = document.getElementById("login-senha");
const mensagemLogin = document.getElementById("mensagem-login");

const botaoLogin = document.getElementById("botao-login");
const botaoSair = document.getElementById("botao-sair");

// Controle para evitar carregar o app mais de uma vez
let appCarregado = false;

// Cria evento para identificar sessão expirada
window.addEventListener("sessao-expirada", async () => {
    await supabase.auth.signOut();
    abrirLogin();
});

// Mostra o sistema de estoque
async function abrirSistema() {
    telaLogin.hidden = true;
    appContainer.hidden = false;

    if (!appCarregado) {
        appCarregado = true;

        try {
            await import("./app.js");
        } catch (erro) {
            appCarregado = false;
            console.error("Erro ao carregar o sistema:", erro);
            mensagemLogin.textContent =
                "Não foi possível carregar o sistema.";
            abrirLogin();
        }
    }
}

// Mostra a tela de login
function abrirLogin() {
    appContainer.hidden = true;
    telaLogin.hidden = false;
}

// Verifica se já existe uma sessão
async function verificarSessao() {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
        console.error("Erro ao verificar sessão:", error);
        mensagemLogin.textContent =
        "Não foi possível verificar sua sessão. Tente entrar novamente.";
        abrirLogin();
        return;
    }

    if (data.session) {
        await abrirSistema();
    } else {
        abrirLogin();
    }
}

// Realiza o login
formLogin.addEventListener("submit", async (event) => {
    event.preventDefault();

    botaoLogin.disabled = true;
    mensagemLogin.textContent = "Verificando acesso...";

    const { error } = await supabase.auth.signInWithPassword({
        email: campoEmail.value.trim(),
        password: campoSenha.value
    });

    if (error) {
        mensagemLogin.textContent =
            "E-mail ou senha inválidos. Tente novamente.";

        botaoLogin.disabled = false;
        return;
    }

    mensagemLogin.textContent = "";
    campoSenha.value = "";

    await abrirSistema();

    botaoLogin.disabled = false;
});

// Realiza o logout
botaoSair.addEventListener("click", async () => {
    botaoSair.disabled = true;

    const { error } = await supabase.auth.signOut();

    if (error) {
        console.error("Erro ao sair:", error);
        botaoSair.disabled = false;
        return;
    }

    // Recarrega a página para limpar o estado do sistema
    window.location.reload();
});

// Inicialização
verificarSessao();
