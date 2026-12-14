// Orquestração: eventos, estado e DOM
import { ItemCompra, ControleOrcamento } from "./models.js";
import { ComprasApi } from "./api.js";

const api = new ComprasApi();
const orcamento = new ControleOrcamento(100);

let itens = [];

// ===== Referências do DOM =====
const inputNome = document.querySelector("#nome");
const inputPreco = document.querySelector("#preco");
const inputQuantidade = document.querySelector("#quantidade");
const inputCategoria = document.querySelector("#categoria");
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

// ===== Renderização segura (sem innerHTML) =====
function atualizarTela() {
  listaEl.textContent = "";

  for (const item of itens) {
    const li = document.createElement("li");
    li.textContent = item.formatarTexto();
    listaEl.appendChild(li);
  }

  const { quantidadeItens, total, saldo, estourado, valorComDesconto } =
    orcamento.calcularResumo(itens);

  qtdItensEl.textContent = quantidadeItens;
  totalEl.textContent = `R$ ${total.toFixed(2)}`;
  saldoEl.textContent = `R$ ${saldo.toFixed(2)}`;

  if (estourado) {
    statusEl.textContent = "Orçamento estourado!";
    statusEl.classList.add("alerta");
  } else {
    statusEl.textContent = "Dentro do orçamento";
    statusEl.classList.remove("alerta");
  }

  descontoEl.textContent =
    valorComDesconto !== null
      ? `Desconto de 10% aplicado! Valor final: R$ ${valorComDesconto.toFixed(2)}`
      : "";
}

// ===== Carregamento inicial =====
async function carregarLista() {
  mensagemEl.textContent = "Carregando lista...";
  btnAdicionar.disabled = true;

  try {
    const dados = await api.listar(5);
    itens = dados.map((dado) => new ItemCompra(dado));

    mensagemEl.textContent = itens.length === 0 ? "Nenhum item na lista." : "";
  } catch (erro) {
    itens = [];
    mensagemEl.textContent = erro.message;
  } finally {
    btnAdicionar.disabled = false;
    atualizarTela();
  }
}

// ===== Cadastro assíncrono =====
async function adicionarItem() {
  const nome = inputNome.value.trim();
  const preco = Number(inputPreco.value);
  const quantidade = Number(inputQuantidade.value);
  const categoriaValor = inputCategoria.value.trim();

  // Guard clause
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

  const payload = {
    nome,
    preco,
    quantidade,
    detalhes: categoriaValor ? { categoria: categoriaValor } : null
  };

  mensagemEl.textContent = "Salvando item...";
  btnAdicionar.disabled = true;

  try {
    const itemCriado = await api.criar(payload);

    // Atualização imutável (sem push)
    itens = [...itens, new ItemCompra(itemCriado)];

    mensagemEl.textContent = "Item adicionado com sucesso!";
    inputNome.value = "";
    inputPreco.value = "";
    inputQuantidade.value = "1";
    inputCategoria.value = "";
    inputNome.focus();

    atualizarTela();
  } catch (erro) {
    mensagemEl.textContent = `Não foi possível salvar o item: ${erro.message}`;
  } finally {
    btnAdicionar.disabled = false;
  }
}

// ===== Eventos =====
function eventListeners() {
  btnAdicionar.addEventListener("click", adicionarItem);

  btnDesfazer.addEventListener("click", () => {
    itens = itens.slice(0, -1);
    mensagemEl.textContent = itens.length === 0 ? "Nenhum item na lista." : "";
    atualizarTela();
  });

  btnLimpar.addEventListener("click", () => {
    itens = [];
    mensagemEl.textContent = "Nenhum item na lista.";
    atualizarTela();
  });
}

eventListeners();
carregarLista();
