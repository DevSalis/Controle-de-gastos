// ======== VARIÁVEIS ========
let gastos = [];
let fixas = [];

// ======== CARREGAR E SALVAR ========
function salvarDados() {
  localStorage.setItem("gastos", JSON.stringify(gastos));
  localStorage.setItem("fixas", JSON.stringify(fixas));
}

function carregarDados() {
  gastos = JSON.parse(localStorage.getItem("gastos")) || [];
  fixas = JSON.parse(localStorage.getItem("fixas")) || [];
  renderGastos();
  renderFixas();
  atualizarRelatorio();
  atualizarGrafico();
}

// ======== FORM GASTOS ========
document.getElementById("categoria").addEventListener("change", function () {
  let descricao = document.getElementById("descricao-gasto");
  descricao.style.display = this.value === "Outros" ? "block" : "none";
});

document.getElementById("form-gasto").addEventListener("submit", function (e) {
  e.preventDefault();
  let categoria = document.getElementById("categoria").value;
  let descricao = document.getElementById("descricao-gasto").value.trim();
  let valor = parseFloat(document.getElementById("valor").value);
  let tipo = document.getElementById("tipo").value;
  let data = document.getElementById("data").value;
  let estabelecimento = document.getElementById("estabelecimento").value;

  gastos.push({ categoria, descricao, valor, tipo, data, estabelecimento });
  salvarDados();
  renderGastos();
  atualizarRelatorio();
  atualizarGrafico();
  this.reset();
  document.getElementById("descricao-gasto").style.display = "none";
});

// ======== FORM FIXAS ========
document
  .getElementById("fixa-categoria")
  .addEventListener("change", function () {
    let descricao = document.getElementById("descricao-fixa");
    descricao.style.display = this.value === "Outros" ? "block" : "none";
  });

document.getElementById("form-fixa").addEventListener("submit", function (e) {
  e.preventDefault();
  let categoria = document.getElementById("fixa-categoria").value;
  let descricao = document.getElementById("descricao-fixa").value.trim();
  let valor = parseFloat(document.getElementById("fixa-valor").value);
  let data = document.getElementById("fixa-data").value;

  fixas.push({ categoria, descricao, valor, data });
  salvarDados();
  renderFixas();
  atualizarRelatorio();
  this.reset();
  document.getElementById("descricao-fixa").style.display = "none";
});

// ======== RENDER LISTAS ========
function renderGastos() {
  let lista = document.getElementById("lista-gastos");
  lista.innerHTML = "";
  gastos.forEach((g, i) => {
    let li = document.createElement("li");
    li.textContent = `${g.categoria} - R$${g.valor.toFixed(2)} (${g.tipo}) em ${
      g.data
    } no ${g.estabelecimento || "N/I"}`;
    if (g.descricao) li.textContent += ` | Obs: ${g.descricao}`;

    let btn = document.createElement("button");
    btn.textContent = "Excluir";
    btn.onclick = () => {
      gastos.splice(i, 1);
      salvarDados();
      renderGastos();
      atualizarRelatorio();
      atualizarGrafico();
    };
    li.appendChild(btn);
    lista.appendChild(li);
  });
}

function renderFixas() {
  let lista = document.getElementById("lista-fixas");
  lista.innerHTML = "";
  fixas.forEach((f, i) => {
    let li = document.createElement("li");
    li.textContent = `${f.categoria} - R$${f.valor.toFixed(2)} (todo dia ${
      f.data
    })`;
    if (f.descricao) li.textContent += ` | Obs: ${f.descricao}`;

    let btn = document.createElement("button");
    btn.textContent = "Excluir";
    btn.onclick = () => {
      fixas.splice(i, 1);
      salvarDados();
      renderFixas();
      atualizarRelatorio();
    };
    li.appendChild(btn);
    lista.appendChild(li);
  });
}

// ======== RELATÓRIO ========
function atualizarRelatorio() {
  let totalGastos = gastos.reduce((s, g) => s + g.valor, 0);
  let totalFixas = fixas.reduce((s, f) => s + f.valor, 0);
  let total = totalGastos + totalFixas;

  document.getElementById("relatorio").innerHTML = `
    <p>Total de Gastos Variáveis: R$${totalGastos.toFixed(2)}</p>
    <p>Total de Contas Fixas: R$${totalFixas.toFixed(2)}</p>
    <p><strong>Total Geral: R$${total.toFixed(2)}</strong></p>
  `;
}

// ======== GRÁFICO ========
let ctx = document.getElementById("grafico").getContext("2d");
let grafico = new Chart(ctx, {
  type: "bar",
  data: {
    labels: [],
    datasets: [
      { label: "Gastos por Categoria", data: [], backgroundColor: "#007bff" },
    ],
  },
  options: { responsive: true, plugins: { legend: { display: false } } },
});

function atualizarGrafico() {
  let categorias = {};
  gastos.forEach((g) => {
    if (categorias[g.categoria]) categorias[g.categoria] += g.valor;
    else categorias[g.categoria] = g.valor;
  });
  grafico.data.labels = Object.keys(categorias);
  grafico.data.datasets[0].data = Object.values(categorias);
  grafico.update();
}

// ======== EXPORTAR CSV =========
document.getElementById("exportar").addEventListener("click", function () {
  let linhas = [];
  linhas.push([
    "Tipo",
    "Categoria",
    "Descrição",
    "Valor",
    "Data",
    "Estabelecimento/Vencimento",
  ]);

  gastos.forEach((g) =>
    linhas.push([
      "Gasto",
      g.categoria,
      g.descricao || "",
      g.valor,
      g.data,
      g.estabelecimento,
    ])
  );
  fixas.forEach((f) =>
    linhas.push([
      "Conta Fixa",
      f.categoria,
      f.descricao || "",
      f.valor,
      f.data,
      "",
    ])
  );

  let csvContent =
    "data:text/csv;charset=utf-8," + linhas.map((l) => l.join(";")).join("\n");

  let link = document.createElement("a");
  link.setAttribute("href", encodeURI(csvContent));
  link.setAttribute("download", "gastos_exportados.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
});

// ======== RESETAR DADOS =========
document.getElementById("resetar").addEventListener("click", function () {
  if (confirm("Tem certeza que deseja apagar todos os dados?")) {
    gastos = [];
    fixas = [];
    salvarDados();
    renderGastos();
    renderFixas();
    atualizarRelatorio();
    atualizarGrafico();
  }
});

// ======== INICIALIZAÇÃO ========
carregarDados();

// ============ MENU ============
document.getElementById("menu-gasto").addEventListener("click", function (e) {
  e.preventDefault();
  document.getElementById("secao-gasto").style.display = "block";
  document.getElementById("secao-fixa").style.display = "none";
});

document.getElementById("menu-fixa").addEventListener("click", function (e) {
  e.preventDefault();
  document.getElementById("secao-fixa").style.display = "block";
  document.getElementById("secao-gasto").style.display = "none";
});
