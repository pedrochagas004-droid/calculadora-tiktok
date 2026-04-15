/**
 * script.js — Silk Store | Calculadora TikTok Shop
 */

/* =============================================================
   1. UTILITÁRIOS DE FORMATAÇÃO
============================================================= */
const fmt = (n) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(
    n,
  );

const fmtPct = (n) => n.toFixed(1).replace(".", ",") + "%";

const lerInput = (id) => parseFloat(document.getElementById(id).value) || 0;

/* =============================================================
   2. LÓGICA DE CÁLCULO
============================================================= */
function calcularLucro(
  precoUnit,
  custoUnit,
  embUnit,
  taxaTk,
  comissao,
  qtd = 1,
  descPct = 0,
  taxaFixa = 0,
) {
  const precoTotal = precoUnit * qtd;
  const precoComDesconto = precoTotal * (1 - descPct / 100);

  const taxaValor = precoComDesconto * (taxaTk / 100);
  const comissaoValor = precoComDesconto * (comissao / 100);
  const custoTotal = custoUnit * qtd;
  const embTotal = embUnit * qtd;

  // A Taxa Fixa entra aqui somando ao custo total
  const totalCustos =
    taxaValor + comissaoValor + custoTotal + embTotal + taxaFixa;
  const lucro = precoComDesconto - totalCustos;
  const margem = precoComDesconto > 0 ? (lucro / precoComDesconto) * 100 : 0;

  return {
    precoFinal: precoComDesconto,
    taxaValor,
    comissaoValor,
    custoTotal,
    embTotal,
    taxaFixa, // Adicionado para exibir no card
    totalCustos,
    lucro,
    margem,
  };
}

/* =============================================================
   3. RENDERIZAÇÃO DE RESULTADOS
============================================================= */
function renderizarCard(titulo, icone, dados, isKit = false, dadosBase = null) {
  const positivo = dados.lucro >= 0;
  const classeValor = positivo ? "positive" : "negative";

  let badgeGanho = "";
  if (isKit && dadosBase) {
    const ganho = dados.lucro - dadosBase.lucro;
    if (ganho > 0) {
      badgeGanho = `<div class="kit-gain-badge">▲ ${fmt(ganho)} a mais que a peça única</div>`;
    }
  }

  return `
    <div class="result-card animate-in">
      <div class="result-card-header">
        <span class="mode-icon" aria-hidden="true">${icone}</span>
        ${titulo}
      </div>

      <div class="result-grid">
        <div class="result-item highlight ${!positivo ? "highlight-red" : ""}">
          <span class="result-label">Lucro Líquido</span>
          <span class="result-value ${classeValor}">${fmt(dados.lucro)}</span>
          ${badgeGanho}
        </div>
        <div class="result-item">
          <span class="result-label">Margem</span>
          <span class="result-value ${classeValor}">${fmtPct(dados.margem)}</span>
        </div>
        <div class="result-item">
          <span class="result-label">Receita Total</span>
          <span class="result-value">${fmt(dados.precoFinal)}</span>
        </div>
      </div>

      <div class="breakdown-wrapper">
        <div class="section-label">
          <span class="dot" style="background: var(--text-muted);"></span>
          Detalhamento
        </div>
        <div class="breakdown">
          <div class="breakdown-row">
            <span class="name"><span class="color-dot" style="background:#E74C3C;"></span>Custo de Produção</span>
            <span class="val cost">− ${fmt(dados.custoTotal)}</span>
          </div>
          <div class="breakdown-row">
            <span class="name"><span class="color-dot" style="background:#E67E22;"></span>Embalagem / Frete</span>
            <span class="val cost">− ${fmt(dados.embTotal)}</span>
          </div>
          <div class="breakdown-row">
            <span class="name"><span class="color-dot" style="background:#8E44AD;"></span>Taxa TikTok %</span>
            <span class="val cost">− ${fmt(dados.taxaValor)}</span>
          </div>
          <div class="breakdown-row">
            <span class="name"><span class="color-dot" style="background:#2980B9;"></span>Comissão Afiliado</span>
            <span class="val cost">− ${fmt(dados.comissaoValor)}</span>
          </div>
          
          <div class="breakdown-row">
            <span class="name"><span class="color-dot" style="background:#7F8C8D;"></span>Taxa Fixa</span>
            <span class="val cost">− ${fmt(dados.taxaFixa)}</span>
          </div>

          <div class="breakdown-row total">
            <span class="name">Total de Custos</span>
            <span class="val cost">− ${fmt(dados.totalCustos)}</span>
          </div>
        </div>
      </div>
    </div>`;
}

/* =============================================================
   4. HELPERS DE INTERFACE
============================================================= */
function validarPreco(preco) {
  if (preco <= 0) {
    alert("Informe o Preço de Venda para continuar.");
    document.getElementById("preco").focus();
    return false;
  }
  return true;
}

function lerFormulario() {
  return {
    preco: lerInput("preco"),
    custo: lerInput("custoUnidade"),
    emb: lerInput("embalagem"),
    taxaTk: lerInput("taxaTiktok"),
    comissao: lerInput("comissao"),
    desconto: lerInput("desconto"),
    taxaFixa: lerInput("taxaFixa"), // Captura o novo campo
  };
}

function mostrarResultados() {
  const area = document.getElementById("resultsArea");
  requestAnimationFrame(() => {
    area.classList.add("visible");
  });
  setTimeout(() => {
    area.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 100);
}

/* =============================================================
   5. AÇÕES DOS BOTÕES
============================================================= */
function calcular() {
  const { preco, custo, emb, taxaTk, comissao, taxaFixa } = lerFormulario();
  if (!validarPreco(preco)) return;

  const dados = calcularLucro(
    preco,
    custo,
    emb,
    taxaTk,
    comissao,
    1,
    0,
    taxaFixa,
  );
  document.getElementById("resultsArea").innerHTML = renderizarCard(
    "Peça Única",
    "👚",
    dados,
  );
  mostrarResultados();
}

function simularKit() {
  const { preco, custo, emb, taxaTk, comissao, desconto, taxaFixa } =
    lerFormulario();
  if (!validarPreco(preco)) return;

  const dadosPeca = calcularLucro(
    preco,
    custo,
    emb,
    taxaTk,
    comissao,
    1,
    0,
    taxaFixa,
  );
  const dadosKit = calcularLucro(
    preco,
    custo,
    emb,
    taxaTk,
    comissao,
    3,
    desconto,
    taxaFixa,
  );

  document.getElementById("resultsArea").innerHTML =
    renderizarCard("Peça Única", "👚", dadosPeca) +
    `<div class="compare-divider"><span>VS Kit</span></div>` +
    renderizarCard(
      `Kit (3 peças · ${desconto}% off)`,
      "📦",
      dadosKit,
      true,
      dadosPeca,
    );

  mostrarResultados();
}

/* =============================================================
   6. INICIALIZAÇÃO
============================================================= */
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("btnCalcular").addEventListener("click", calcular);
  document
    .getElementById("btnSimularKit")
    .addEventListener("click", simularKit);

  const sliderDesconto = document.getElementById("desconto");
  const labelDesconto = document.getElementById("descontoLabel");

  sliderDesconto.addEventListener("input", (e) => {
    labelDesconto.textContent = e.target.value + "%";
  });
});
