// Configurações
const WHATSAPP_NUMERO = "5551995380016";
const SENHA_ADMIN = "81807068";
const IMGBB_API_KEY = "ef83eef0d96f928a96bfbd8119230476";

// Produtos Iniciais do Catálogo
const produtosPadrao = [
  {
    nome: "Bolo Caseiro Divino",
    preco: "R$ 45,00",
    descricao: "Bolo caseiro preparado com ingredientes selecionados.",
    imagem: "https://via.placeholder.com/300/f3ede4/4a2e1b?text=Sabor+%26+Afeto"
  },
  {
    nome: "Pão de Queijo Especial",
    preco: "R$ 25,00",
    descricao: "Receita artesanal deliciosa.",
    imagem: "https://via.placeholder.com/300/f3ede4/4a2e1b?text=Sabor+%26+Afeto"
  }
];

let produtos = JSON.parse(localStorage.getItem('sabor_afeto_produtos')) || produtosPadrao;

function renderizarProdutos() {
  const container = document.getElementById('grid-produtos');
  container.innerHTML = "";

  produtos.forEach((produto, index) => {
    const mensagem = encodeURIComponent(`Olá, Luti! Gostaria de encomendar: ${produto.nome} (${produto.preco})`);
    const linkWhatsapp = `https://wa.me/${WHATSAPP_NUMERO}?text=${mensagem}`;
    const isAdmin = !document.getElementById('admin-panel-area').classList.contains('hidden');

    const card = `
      <div class="bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow p-4 flex flex-col justify-between border border-[#e8ded1] relative">
        ${isAdmin ? `
          <div class="absolute top-2 right-2 flex gap-1 z-10">
            <button onclick="editarProduto(${index})" class="bg-blue-600 text-white p-1.5 rounded-full text-xs hover:bg-blue-700"><i class="fa-solid fa-pen"></i></button>
            <button onclick="excluirProduto(${index})" class="bg-red-600 text-white p-1.5 rounded-full text-xs hover:bg-red-700"><i class="fa-solid fa-trash"></i></button>
          </div>
        ` : ''}
        <div>
          <img src="${produto.imagem}" alt="${produto.nome}" class="w-full h-48 object-cover rounded-xl mb-4 bg-[#f3ede4]">
          <h3 class="text-xl font-bold text-[#4a2e1b]">${produto.nome}</h3>
          <p class="text-sm text-gray-600 mt-1">${produto.descricao}</p>
        </div>
        <div class="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
          <span class="text-lg font-bold text-[#4a2e1b]">${produto.preco}</span>
          <a href="${linkWhatsapp}" target="_blank" rel="noopener noreferrer" 
             class="bg-[#25D366] hover:bg-[#20ba5a] text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors">
            <i class="fa-brands fa-whatsapp text-base"></i>
            Pedir no WhatsApp
          </a>
        </div>
      </div>
    `;
    container.innerHTML += card;
  });
}

function toggleAdminModal() {
  const modal = document.getElementById('admin-modal');
  modal.classList.toggle('hidden');
  modal.classList.toggle('flex');
}

function validarSenha() {
  const inputSenha = document.getElementById('admin-password').value;
  if (inputSenha === SENHA_ADMIN) {
    document.getElementById('admin-login-area').classList.add('hidden');
    document.getElementById('admin-panel-area').classList.remove('hidden');
    renderizarProdutos();
  } else {
    alert('Senha incorreta!');
  }
}

async function salvarProduto() {
  const index = document.getElementById('prod-index').value;
  const nome = document.getElementById('prod-nome').value;
  const preco = document.getElementById('prod-preco').value;
  const descricao = document.getElementById('prod-desc').value;
  const fileInput = document.getElementById('prod-img-file');

  if (!nome || !preco) {
    alert('Preencha o Nome e o Preço do produto!');
    return;
  }

  let imgUrl = index !== "" ? produtos[index].imagem : "https://via.placeholder.com/300/f3ede4/4a2e1b?text=Sem+Foto";

  if (fileInput.files.length > 0) {
    const file = fileInput.files[0];
    const formData = new FormData();
    formData.append('image', file);

    document.getElementById('btn-salvar').innerText = "Enviando Imagem...";

    try {
      const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
        method: 'POST',
        body: formData
      });
      const data = await response.json();
      if (data.success) {
        imgUrl = data.data.url;
      } else {
        alert('Erro ao enviar imagem.');
      }
    } catch (err) {
      alert('Erro ao conectar com o servidor de fotos.');
    }
  }

  const novoProduto = { nome, preco, descricao, imagem: imgUrl };

  if (index === "") {
    produtos.push(novoProduto);
  } else {
    produtos[index] = novoProduto;
  }

  localStorage.setItem('sabor_afeto_produtos', JSON.stringify(produtos));
  limparFormulario();
  renderizarProdutos();
  document.getElementById('btn-salvar').innerText = "Salvar Produto";
}

function editarProduto(index) {
  const p = produtos[index];
  document.getElementById('prod-index').value = index;
  document.getElementById('prod-nome').value = p.nome;
  document.getElementById('prod-preco').value = p.preco;
  document.getElementById('prod-desc').value = p.descricao;
  document.getElementById('form-title').innerText = "Editar Produto";
  toggleAdminModal();
}

function excluirProduto(index) {
  if (confirm("Deseja remover este produto?")) {
    produtos.splice(index, 1);
    localStorage.setItem('sabor_afeto_produtos', JSON.stringify(produtos));
    renderizarProdutos();
  }
}

function limparFormulario() {
  document.getElementById('prod-index').value = "";
  document.getElementById('prod-nome').value = "";
  document.getElementById('prod-preco').value = "";
  document.getElementById('prod-desc').value = "";
  document.getElementById('prod-img-file').value = "";
  document.getElementById('form-title').innerText = "Adicionar Novo Produto";
}

document.addEventListener('DOMContentLoaded', renderizarProdutos);
