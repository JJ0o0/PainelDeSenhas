class Queue {
    constructor() {
        this.items = [];
    }
    enqueue(item) {
        this.items.push(item);
    }
    dequeue() {
        return this.items.shift();
    }
    isEmpty() {
        return this.items.length === 0;
    }
    size() {
        return this.items.length;
    }
    front() {
        return this.items[0];
    }
    toArray() {
        return this.items;
    }
}

const filaPreferencial = new Queue();
const filaNormal = new Queue();

let contadorSenhas = 0;
let preferenciaisAtendidos = 0;
let normaisAtendidos = 0;
let ultimasSenhas = [];
let temposAtendimento = [];
let agendamentos = [];

function updateClock() {
    const now = new Date();
    const time = now.toLocaleTimeString();
    document.getElementById('clock').textContent = time;
}
setInterval(updateClock, 1000);


document.getElementById('form-senha').addEventListener('submit', (e) => {
    e.preventDefault();
    const tipo = document.getElementById('tipo').value;
    contadorSenhas++;
    const senha = {
        id: contadorSenhas,
        tipo: tipo,
        horarioSolicitacao: new Date()
    };
    
    if (tipo === 'preferencial' || tipo === 'emergencia') {
        filaPreferencial.enqueue(senha);
    } else {
        filaNormal.enqueue(senha);
    }
    atualizarFila();
});

document.getElementById('chamar-proximo').addEventListener('click', () => {
    let senhaAtendida = null;
    
    if (!filaPreferencial.isEmpty()) {
        senhaAtendida = filaPreferencial.dequeue();
        preferenciaisAtendidos++;
    } else if (!filaNormal.isEmpty()) {
        if (preferenciaisAtendidos >= 3 * (normaisAtendidos + 1)) {
            senhaAtendida = filaNormal.dequeue();
            normaisAtendidos++;
        } else {
            alert('Aguarde: Necessário atender mais preferenciais antes de um normal.');
            return;
        }
    } else {
        alert('Nenhuma senha na fila.');
        return;
    }
    
    const tempoEspera = (new Date() - senhaAtendida.horarioSolicitacao) / 1000; // em segundos
    temposAtendimento.push(tempoEspera);
    
    ultimasSenhas.unshift({
        id: senhaAtendida.id,
        tipo: senhaAtendida.tipo,
        horario: new Date().toLocaleTimeString()
    });
    if (ultimasSenhas.length > 5) ultimasSenhas.pop();
    
    atualizarFila();
    atualizarUltimas();
    atualizarTMA();
});

function atualizarFila() {
    document.getElementById('fila-preferencial').innerHTML = filaPreferencial.toArray().map(s => `<li>Senha ${s.id} (${s.tipo})</li>`).join('');
    document.getElementById('fila-normal').innerHTML = filaNormal.toArray().map(s => `<li>Senha ${s.id} (${s.tipo})</li>`).join('');
}

function atualizarUltimas() {
    document.getElementById('lista-ultimas').innerHTML = ultimasSenhas.map(s => `<li>Senha ${s.id} (${s.tipo}) - Atendida às ${s.horario}</li>`).join('');
}

function atualizarTMA() {
    if (temposAtendimento.length === 0) return;
    const media = temposAtendimento.reduce((a, b) => a + b, 0) / temposAtendimento.length;
    document.getElementById('tma-valor').textContent = `TMA: ${media.toFixed(2)} segundos`;
}