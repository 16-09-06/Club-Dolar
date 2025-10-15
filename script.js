document.addEventListener('DOMContentLoaded', () => {
  const apiUrl = 'http://127.0.0.1:8000'; // URL base da sua API

  // Elementos do formulário
  const clienteForm = document.getElementById('cliente-form');
  const clienteIdInput = document.getElementById('cliente-id');
  const nomeInput = document.getElementById('nome');
  const emailInput = document.getElementById('email');
  const telefoneInput = document.getElementById('telefone');
  const btnSalvar = document.getElementById('btn-salvar');
  const btnCancelar = document.getElementById('btn-cancelar');

  // Elementos da busca
  const searchInput = document.getElementById('search-nome');
  const btnBuscar = document.getElementById('btn-buscar');
  const btnListarTodos = document.getElementById('btn-listar-todos');

  // Tabela de clientes
  const clientesTableBody = document.querySelector('#clientes-table tbody');

  // --- FUNÇÕES ---

  /**
   * Busca clientes na API e atualiza a tabela
   * @param {string} nome - O nome para buscar. Se vazio, busca todos.
   */
  const fetchAndDisplayClientes = async (nome = '') => {
    let url = `${apiUrl}/clientes/read/all`;
    if (nome) {
      url = `${apiUrl}/clientes/read/search/${nome}`;
    }
    
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('Erro ao buscar clientes.');
      }
      let clientes = await response.json();

      clientesTableBody.innerHTML = ''; // Limpa a tabela

      if (clientes.length === 0) {
        clientesTableBody.innerHTML = '<tr><td colspan="4">Nenhum cliente encontrado.</td></tr>';
        return;
      }

      clientes.forEach(cliente => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${cliente.nome}</td>
          <td>${cliente.email}</td>
          <td>${cliente.telefone}</td>
          <td class="actions">
            <button class="edit" data-id="${cliente.id}">✏️</button>
            <button class="delete" data-id="${cliente.id}">🗑️</button>
          </td>
        `;
        clientesTableBody.appendChild(tr);
      });
    } catch (error) {
      console.error('Falha:', error);
      clientesTableBody.innerHTML = `<tr><td colspan="4">Erro ao carregar clientes. Verifique se a API está rodando.</td></tr>`;
    }
  };

  // Reseta o formulário para o estado inicial
  const resetForm = () => {
    clienteForm.reset();
    clienteIdInput.value = '';
    btnSalvar.textContent = 'Salvar';
    btnCancelar.style.display = 'none';
  };

  // Preenche o formulário para edição
  const preencherFormParaEdicao = (cliente) => {
    clienteIdInput.value = cliente.id;
    nomeInput.value = cliente.nome;
    emailInput.value = cliente.email;
    telefoneInput.value = cliente.telefone;
    btnSalvar.textContent = 'Atualizar';
    btnCancelar.style.display = 'inline-block';
    window.scrollTo(0, 0); // Rola a página para o topo
  };

  // --- EVENT LISTENERS ---

  // Salvar ou Atualizar cliente
  clienteForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const id = clienteIdInput.value;
    const method = id ? 'PUT' : 'POST';
    const url = id ? `${apiUrl}/clientes/update/${id}` : `${apiUrl}/clientes/create`;

    const clienteData = {
      nome: nomeInput.value,
      email: emailInput.value,
      telefone: telefoneInput.value,
    };

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(clienteData),
      });

      if (!response.ok) throw new Error('Erro ao salvar cliente.');

      resetForm();
      fetchAndDisplayClientes(); // Atualiza a lista
    } catch (error) {
      console.error('Falha ao salvar:', error);
      alert('Não foi possível salvar o cliente. Verifique o console para mais detalhes.');
    }
  });

  // Ações na tabela (Editar e Excluir)
  clientesTableBody.addEventListener('click', async (event) => {
    const target = event.target;
    const id = target.dataset.id;

    if (target.classList.contains('delete')) {
      if (confirm('Tem certeza que deseja excluir este cliente?')) {
        try {
          await fetch(`${apiUrl}/clientes/delete/${id}`, { method: 'DELETE' });
          fetchAndDisplayClientes();
        } catch (error) {
          console.error('Falha ao excluir:', error);
          alert('Não foi possível excluir o cliente.');
        }
      }
    }

    if (target.classList.contains('edit')) {
      const row = target.closest('tr');
      const cliente = {
        id: id,
        nome: row.cells[0].textContent,
        email: row.cells[1].textContent,
        telefone: row.cells[2].textContent,
      };
      preencherFormParaEdicao(cliente);
    }
  });

  // Botões de busca
  btnBuscar.addEventListener('click', () => fetchAndDisplayClientes(searchInput.value));
  btnListarTodos.addEventListener('click', () => {
    searchInput.value = '';
    fetchAndDisplayClientes();
  });
  btnCancelar.addEventListener('click', resetForm);

  // Carrega todos os clientes ao iniciar a página
  fetchAndDisplayClientes();
});