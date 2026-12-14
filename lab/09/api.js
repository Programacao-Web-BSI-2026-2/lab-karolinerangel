// Camada de comunicação HTTP (sem DOM)

export class ComprasApi {
  constructor(baseUrl = "https://jsonplaceholder.typicode.com/posts") {
    this.baseUrl = baseUrl;
  }

  async listar(limite = 5) {
    const response = await fetch(this.baseUrl);

    if (!response.ok) {
      throw new Error(`Erro ao carregar itens (HTTP ${response.status})`);
    }

    const dados = await response.json();
    return dados.slice(0, limite);
  }

  async criar(novoItem) {
    const response = await fetch(this.baseUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(novoItem)
    });

    if (!response.ok) {
      throw new Error(`Erro ao salvar item (HTTP ${response.status})`);
    }

    return await response.json();
  }
}
