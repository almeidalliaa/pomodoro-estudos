let minutosEstudo = 25;
let minutosPausa = 5;
const totalCiclos = 4;

let cicloAtual = 1;
let emFoco = true;
let tempoRestante = minutosEstudo * 60;
let intervalo = null;

const visorTempo = document.getElementById('timer-display');
const seloStatus = document.getElementById('status-badge');
const textoCiclo = document.getElementById('cycle-text');
const bolinhas = document.querySelectorAll('.dot');

const btn25 = document.getElementById('btn-25');
const btn50 = document.getElementById('btn-50');
const btnIniciar = document.getElementById('btn-iniciar');
const btnPausar = document.getElementById('btn-pausar');
const btnReiniciar = document.getElementById('btn-reiniciar');

function formatarTempo(segundos) {
  const min = Math.floor(segundos / 60);
  const seg = segundos % 60;
  return `${String(min).padStart(2, '0')}:${String(seg).padStart(2, '0')}`;
}

function atualizarTela() {
  const tempoFormatado = formatarTempo(tempoRestante);
  visorTempo.textContent = tempoFormatado;
  document.title = `${tempoFormatado} - ${emFoco ? 'Foco' : 'Descanso'} | Pomodoro`;

  if (emFoco) {
    seloStatus.textContent = 'Hora de Focar';
    seloStatus.className = 'badge focus';
  } else {
    seloStatus.textContent = 'Pausa & Descanso';
    seloStatus.className = 'badge break';
  }

  textoCiclo.textContent = `Ciclo ${cicloAtual} de ${totalCiclos}`;

  bolinhas.forEach((dot, index) => {
    dot.className = 'dot';
    if (index + 1 < cicloAtual) {
      dot.classList.add('done');
    } else if (index + 1 === cicloAtual) {
      dot.classList.add('active');
    }
  });
}

function tocarAviso() {
  const audio = new Audio('aviso.mp3');
  audio.volume = 0.5;
  audio.play();
}

function finalizarFase() {
  tocarAviso();

  if (emFoco) {
    emFoco = false;
    tempoRestante = minutosPausa * 60;
    atualizarTela();
  } else {
    if (cicloAtual < totalCiclos) {
      cicloAtual++;
      emFoco = true;
      tempoRestante = minutosEstudo * 60;
      atualizarTela();
    } else {
      pausar();
      seloStatus.textContent = '4 Ciclos Concluídos!';
      seloStatus.className = 'badge break';
      bolinhas.forEach((dot) => (dot.className = 'dot done'));
      document.title = 'Concluído! | Pomodoro';
    }
  }
}

function iniciar() {
  if (intervalo !== null) return;

  intervalo = setInterval(() => {
    if (tempoRestante > 0) {
      tempoRestante--;
      atualizarTela();
    } else {
      finalizarFase();
    }
  }, 1000);
}

function pausar() {
  clearInterval(intervalo);
  intervalo = null;
}

function reiniciar() {
  pausar();
  cicloAtual = 1;
  emFoco = true;
  tempoRestante = minutosEstudo * 60;
  atualizarTela();
}

function mudarModo(estudo, pausa) {
  minutosEstudo = estudo;
  minutosPausa = pausa;

  btn25.classList.toggle('active', estudo === 25);
  btn50.classList.toggle('active', estudo === 50);

  reiniciar();
}

btn25.addEventListener('click', () => mudarModo(25, 5));
btn50.addEventListener('click', () => mudarModo(50, 10));
btnIniciar.addEventListener('click', iniciar);
btnPausar.addEventListener('click', pausar);
btnReiniciar.addEventListener('click', reiniciar);

const campoAssunto = document.getElementById('study-input');
const btnAdicionar = document.getElementById('add-task-btn');
const listaTarefas = document.getElementById('task-list');
let tarefas = JSON.parse(localStorage.getItem('pomodoroTarefas')) || [];

function salvarTarefas() {
  localStorage.setItem('pomodoroTarefas', JSON.stringify(tarefas));
}

function mostrarTarefas() {
  listaTarefas.innerHTML = '';

  tarefas.forEach((tarefa, index) => {
    const item = document.createElement('li');
    item.className = `task-item ${tarefa.feita ? 'done' : ''}`;

    const esquerda = document.createElement('div');
    esquerda.className = 'task-left';
    esquerda.addEventListener('click', () => alternarTarefa(index));

    const check = document.createElement('span');
    check.className = 'task-check';
    check.textContent = tarefa.feita ? '✓' : '';

    const texto = document.createElement('span');
    texto.className = 'task-text';
    texto.textContent = tarefa.texto;

    esquerda.appendChild(check);
    esquerda.appendChild(texto);

    const btnRemover = document.createElement('button');
    btnRemover.className = 'remove-task-btn';
    btnRemover.textContent = '×';
    btnRemover.title = 'Remover assunto';
    btnRemover.addEventListener('click', () => removerTarefa(index));

    item.appendChild(esquerda);
    item.appendChild(btnRemover);
    listaTarefas.appendChild(item);
  });
}

function adicionarTarefa() {
  const texto = campoAssunto.value.trim();
  if (!texto) return;

  tarefas.push({ texto: texto, feita: false });
  campoAssunto.value = '';
  salvarTarefas();
  mostrarTarefas();
}

function alternarTarefa(index) {
  tarefas[index].feita = !tarefas[index].feita;
  salvarTarefas();
  mostrarTarefas();
}

function removerTarefa(index) {
  tarefas.splice(index, 1);
  salvarTarefas();
  mostrarTarefas();
}

btnAdicionar.addEventListener('click', adicionarTarefa);
campoAssunto.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    adicionarTarefa();
  }
});

atualizarTela();
mostrarTarefas();