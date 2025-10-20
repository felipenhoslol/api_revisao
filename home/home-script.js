// --- CONFIGURAÇÃO ---
// IMPORTANTE: Coloque suas chaves de API aqui
const apiKeyWeather = '84f92e4c21497438420b73472b0e21c9';
const apiKeyLastFM = '458c047162fc8d8fa7bae17c5cd36be1'; // <-- COLOQUE SUA CHAVE DO LAST.FM AQUI

// --- ELEMENTOS DO HTML ---
const climaWidget = document.getElementById('widget-clima-content');
const musicaWidget = document.getElementById('widget-musica-content');

// --- FUNÇÃO EXECUTADA QUANDO A PÁGINA CARREGA ---
window.addEventListener('DOMContentLoaded', () => {
    // Executa as duas buscas ao mesmo tempo
    buscarClimaLocal();
    buscarTopArtistaBrasil();
});

// --- FUNÇÕES DE BUSCA (FETCH) ---

async function buscarClimaLocal() {
    // URL pré-configurada para Caçapava
    const url = `https://api.openweathermap.org/data/2.5/weather?q=Caçapava&appid=${apiKeyWeather}&units=metric&lang=pt_br`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Não foi possível obter o clima.');
        
        const data = await response.json();

        // Cria o HTML para o widget de clima
        const iconCode = data.weather[0].icon;
        climaWidget.innerHTML = `
            <div class="clima-info">
                <img src="https://openweathermap.org/img/wn/${iconCode}.png" alt="Ícone do Clima">
                <span class="temperatura">${Math.round(data.main.temp)}°C</span>
            </div>
            <p class="descricao">${data.weather[0].description}</p>
        `;

    } catch (error) {
        console.error("Erro no widget de clima:", error);
        climaWidget.innerHTML = `<p class="erro">Não foi possível carregar o clima.</p>`;
    }
}

async function buscarTopArtistaBrasil() {
    // URL para buscar o top artista no Brasil
    const url = `https://ws.audioscrobbler.com/2.0/?method=geo.gettopartists&country=brazil&api_key=${apiKeyLastFM}&format=json`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('Não foi possível obter o top artista.');

        const data = await response.json();
        const topArtista = data.topartists.artist[0]; // Pega o primeiro artista da lista

        // Cria o HTML para o widget de música
        musicaWidget.innerHTML = `
            <p class="artista-nome">${topArtista.name}</p>
            <a href="${topArtista.url}" target="_blank" class="link-lastfm">Ver no Last.fm</a>
        `;

    } catch (error) {
        console.error("Erro no widget de música:", error);
        musicaWidget.innerHTML = `<p class="erro">Não foi possível carregar o artista.</p>`;
    }
}