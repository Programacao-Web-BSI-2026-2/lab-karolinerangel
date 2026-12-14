// Camada de domínio: regras de negócio (sem DOM e sem fetch)

export class ItemCompra {
  constructor({ id, nome, title, preco, quantidade, detalhes } = {}) {
    this.id = id ?? Date.now();
    this.nome = nome ?? title ?? "Item sem nome";
    this.preco = Number(preco ?? 10);
    this.quantidade = Number(quantidade ?? 1);
    this.categoria = detalhes?.categoria ?? "Geral";
  }

  calcularSubtotal() {
    return this.preco * this.quantidade;
  }

  formatarTexto() {
    return `${this.nome} [${this.categoria}] — ${this.quantidade}x R$ ${this.preco.toFixed(2)} = R$ ${this.calcularSubtotal().toFixed(2)}`;
  }

  toJSON() {
    return {
      id: this.id,
      nome: this.nome,
      preco: this.preco,
      quantidade: this.quantidade,
      detalhes: { categoria: this.categoria }
    };
  }
}

export class ControleOrcamento {
  constructor(limite = 100, limiteDesconto = 150, percentualDesconto = 0.1) {
    this.limite = limite;
    this.limiteDesconto = limiteDesconto;
    this.percentualDesconto = percentualDesconto;
  }

  calcularResumo(itens) {
    const total = itens.reduce((soma, item) => soma + item.calcularSubtotal(), 0);

    return {
      quantidadeItens: itens.length,
      total,
      saldo: this.limite - total,
      estourado: total > this.limite,
      valorComDesconto:
        total > this.limiteDesconto ? total * (1 - this.percentualDesconto) : null
    };
  }
}
