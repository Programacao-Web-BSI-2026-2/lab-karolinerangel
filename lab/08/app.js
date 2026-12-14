// ===== Constantes =====
const LIMITE = 100;
const LIMITE_DESCONTO = 150;
const CHAVE_STORAGE = "lista_compras_itens";

// ===== Persistência (localStorage + JSON) =====
function carregarItens() {
  try {
    const dados = localStorage.getItem(CHAVE_STORAGE);

    if (dados === null || dados === "") {
      return [];
    }

    const convertido = JSON.parse(dados);

    if (!Array.isArray(convertido)) {
      return [];
    }

    return convertido;
  } catch (erro) {
    console.error("Erro ao carregar os itens salvos:", erro);
    return [];
  }
}

function salvarItens() {
  try {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(itens));
  } catch (erro) {
    console.error("Erro ao salvar os itens:", erro);
  }
}

// ===== Estado inicial =====
let itens = carregarItens();

// ===== Referências do DOM =====
const inputNome = document.querySelector("#nome");
const inputPreco = document.querySelector("#preco");
const inputQuantidade = document.querySelector("#quantidade");
const btnAdicionar = document.querySelector("#btn-adicionar");
const btnDesfazer = document.querySelector("#btn-desfazer");
const btnLimpar = document.querySelector("#btn-limpar");
const mensagemEl = document.querySelector("#mensagem");
const qtdItensEl = document.querySelector("#qtd-itens");
const totalEl = document.querySelector("#total");
const saldoEl = document.querySelector("#saldo");
const descontoEl = document.querySelector("#desconto");
const statusEl = document.querySelector("#status-orcamento");
const listaEl = document.querySelector("#lista");

// ===== Sincroniza o array itens com a interface =====
function atualizarTela() {
  listaEl.innerHTML = "";
  let total = 0;

  for (const item of itens) {
    const subtotal = item.preco * item.quantidade;
    total = total + subtotal;

    const li = document.createElement("li");
    li.textContent =
      item.nome + " — " + item.quantidade + " x R$ " + item.preco.toFixed(2) +
      " = R$ " + subtotal.toFixed(2);
    listaEl.appendChild(li);
  }

  // Resumo
  qtdItensEl.textContent = itens.length;
  totalEl.textContent = "R$ " + total.toFixed(2);
  saldoEl.textContent = "R$ " + (LIMITE - total).toFixed(2);

  // Regra orçamentária
  if (total > LIMITE) {
    statusEl.textContent = "Orçamento estourado!";
    statusEl.classList.add("alerta");
  } else {
    statusEl.textContent = "Dentro do orçamento";
    statusEl.classList.remove("alerta");
  }

  // Desconto progressivo
  if (total > LIMITE_DESCONTO) {
    descontoEl.textContent =
      "Desconto de 10% aplicado! Valor final: R$ " + (total * 0.9).toFixed(2);
  } else {
    descontoEl.textContent = "";
  }
}

// ===== Adicionar item =====
btnAdicionar.addEventListener("click", function () {
  const nome = inputNome.value.trim();
  const preco = Number(inputPreco.value);
  const quantidade = Number(inputQuantidade.value);

  // Guard clause: bloqueia entradas inválidas
  if (
    nome === "" ||
    preco <= 0 ||
    Number.isNaN(preco) ||
    quantidade < 1 ||
    Number.isNaN(quantidade)
  ) {
    mensagemEl.textContent = "Informe nome válido, preço e quantidade maiores que zero.";
    return;
  }

  mensagemEl.textContent = "";
  itens.push({ nome: nome, preco: preco, quantidade: quantidade });
  salvarItens();

  inputNome.value = "";
  inputPreco.value = "";
  inputQuantidade.value = "1";
  inputNome.focus();

  atualizarTela();
});

// ===== Desfazer último item =====
btnDesfazer.addEventListener("click", function () {
  itens.pop();
  salvarItens();
  mensagemEl.textContent = "";
  atualizarTela();
});

// ===== Limpar tudo =====
btnLimpar.addEventListener("click", function () {
  itens = [];
  salvarItens();
  mensagemEl.textContent = "";
  atualizarTela();
});

// Estado inicial consistente (renderiza os itens recuperados)
atualizarTela();
