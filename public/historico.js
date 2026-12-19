const resumo = document.getElementById('resumo');
const tabela = document.getElementById('TabelaHistorico');
const tbody = tabela.querySelector('tbody');

function celula(texto, classe) {
  const td = document.createElement('td');
  td.textContent = texto;
  if (classe) {
    td.className = classe;
  }
  return td;
}
function formatarData(texto) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(texto || '');
  return m ? m[3] + '/' + m[2] + '/' + m[1] + ' ' : '-';
}

async function carregar() {
  const token = pegarToken();
  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  try {
    const [resHistorico, resCartas] = await Promise.all([
      fetch('/usuarios/historico', { headers: { Authorization: 'Bearer ' + token } }),
      fetch('/cartas'),
    ]);

    if (resHistorico.status === 401) {
      sair();
      window.location.href = 'login.html';
      return;
    }
    if (!resHistorico.ok || !resCartas.ok) {
      throw new Error('falha ao carregar');
    }

    const historico = await resHistorico.json();
    // o histórico guarda só o id das cartas, os nomes vêm do serviço de cartas
    const nomes = new Map((await resCartas.json()).map(function (c) { return [c.id, c.nome]; }));

    const est = historico.estatisticas;
    if (est.partidas === 0) {
      resumo.textContent = 'Você ainda não jogou nenhuma partida logado. Vá jogar e volte aqui!';
      return;
    }

    resumo.textContent = est.partidas + ' partida(s) · ' + est.acertos + ' acerto(s)'
      + (est.mediaTentativas !== null ? ' · média de ' + String(est.mediaTentativas).replace('.', ',') + ' tentativas por acerto' : '');

    for (const p of historico.partidas) {
      const tr = document.createElement('tr');
      tr.appendChild(celula(formatarData(p.inicio)));
      tr.appendChild(celula(p.concluido ? 'Acertou' : 'Não concluída', p.concluido ? 'certo' : 'errado'));
      tr.appendChild(celula(p.tentativas));
      tr.appendChild(celula(p.palpites.map(function (id) { return nomes.get(id) || '#' + id; }).join(' → ')));
      tbody.appendChild(tr);
    }
    tabela.style.display = '';
  } catch (erro) {
    console.error(erro);
    resumo.textContent = 'Não foi possível carregar o histórico.';
  }
}

carregar();
