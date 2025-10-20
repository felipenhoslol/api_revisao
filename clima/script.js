const apiKey = '84f92e4c21497438420b73472b0e21c9';

// Seleciona todos os elementos que vamos usar
const cidadeInput = document.getElementById('cidade-input');
const buscarBtn = document.getElementById('buscar-btn');
const climaResultadoDiv = document.getElementById('clima-resultado');
const mensagemInfoDiv = document.getElementById('mensagem-info');

// Elementos de exibição de dados
const cidadeDisplay = document.getElementById('cidade');
const temperaturaDisplay = document.getElementById('temperatura');
const iconeClima = document.getElementById('clima-icone');
const descricaoDisplay = document.getElementById('descricao');
const sensacaoTermicaDisplay = document.getElementById('sensacao-termica');
const umidadeDisplay = document.getElementById('umidade');
const ventoDisplay = document.getElementById('vento');

// --- EVENT LISTENERS ---
buscarBtn.addEventListener('click', buscarClima);
cidadeInput.addEventListener('keyup', (event) => {
    if (event.key === "Enter") {
        buscarClima();
    }
});

function buscarClima() {
    const nomeCidade = cidadeInput.value.trim();
    if (!nomeCidade) return;

    const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${nomeCidade}&appid=${apiKey}&units=metric&lang=pt_br`;

    // Mostra mensagem de carregamento e esconde dados antigos
    exibirMensagem('Buscando...', 'info');
    climaResultadoDiv.classList.add('hidden');

    fetch(apiUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Cidade não encontrada (${response.status})`);
            }
            return response.json();
        })
        .then(data => {
            mensagemInfoDiv.classList.add('hidden'); // Esconde mensagem de carregamento
            climaResultadoDiv.classList.remove('hidden'); // Mostra container de resultados
            atualizarUI(data);
        })
        .catch(error => {
            console.error("Erro na busca:", error);
            exibirMensagem(error.message, 'erro');
        });
}

function atualizarUI(data) {
    // Atualiza todos os elementos na tela com os novos dados
    cidadeDisplay.textContent = data.name;
    temperaturaDisplay.textContent = `${Math.round(data.main.temp)}°C`;
    descricaoDisplay.textContent = data.weather[0].description;
    sensacaoTermicaDisplay.textContent = `Sensação térmica: ${Math.round(data.main.feels_like)}°C`;
    umidadeDisplay.textContent = `${data.main.humidity}%`;
    ventoDisplay.textContent = `${(data.wind.speed * 3.6).toFixed(1)} km/h`; // Converte de m/s para km/h

    // Pega o ícone da API
    const iconCode = data.weather[0].icon;
    iconeClima.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

    // Atualiza o fundo da página
    atualizarFundo(iconCode);
}

function atualizarFundo(iconCode) {
    let gradient = '';
    const isNight = iconCode.endsWith('n');
    const conditionCode = iconCode.substring(0, 2);

    if (isNight) {
        // --- GRADIENTES PARA A NOITE ---
        switch (conditionCode) {
            case '01': // Céu Limpo (Noite)
                gradient = 'linear-gradient(to top, #0f2027, #203a43, #2c5364)';
                break;
            case '02': case '03': case '04': // Nuvens (Noite)
                gradient = 'linear-gradient(to top, #2c3e50, #485563)';
                break;
            case '09': case '10': // Chuva (Noite)
                gradient = 'linear-gradient(to top, #232526, #414345)';
                break;
            case '11': // Tempestade (Noite)
                gradient = 'linear-gradient(to top, #000000, #434343)';
                break;
            default: // Padrão Noite
                gradient = 'linear-gradient(to top, #2c3e50, #485563)';
        }
    } else {
        // --- GRADIENTES PARA O DIA ---
        switch (conditionCode) {
            case '01': // Céu Limpo (Dia)
                gradient = 'linear-gradient(to top, #2980b9, #6dd5fa)';
                break;
            case '02': case '03': case '04': // Nuvens (Dia)
                gradient = 'linear-gradient(to top, #606c88, #b8c6db)';
                break;
            case '09': case '10': // Chuva (Dia)
                gradient = 'linear-gradient(to top, #52596d, #8990a0)';
                break;
            case '11': // Tempestade (Dia)
                gradient = 'linear-gradient(to top, #2c3e50, #bdc3c7)';
                break;
            case '13': // Neve
                gradient = 'linear-gradient(to top, #e6dada, #ffffff)';
                break;
            case '50': // Névoa
                gradient = 'linear-gradient(to top, #bdc3c7, #2c3e50)';
                break;
            default: // Padrão Dia
                gradient = 'linear-gradient(to top, #606c88, #b8c6db)';
        }
    }
    // Define o gradiente de fundo no body
    document.body.style.background = gradient;
}

function exibirMensagem(texto, tipo) {
    mensagemInfoDiv.textContent = texto;
    mensagemInfoDiv.classList.remove('hidden');
    // Adiciona estilo de erro se necessário
    if (tipo === 'erro') {
        mensagemInfoDiv.style.backgroundColor = 'rgba(255, 0, 0, 0.3)';
        mensagemInfoDiv.style.borderColor = 'red';
    } else {
        mensagemInfoDiv.style.backgroundColor = 'rgba(0, 150, 255, 0.3)';
        mensagemInfoDiv.style.borderColor = 'blue';
    }
}