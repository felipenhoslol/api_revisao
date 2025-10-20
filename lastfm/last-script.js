// --- CONFIGURAÇÃO ---
const apiKey = '458c047162fc8d8fa7bae17c5cd36be1'; // <-- CONFIRME SUA CHAVE AQUI
const apiUrlBase = 'https://ws.audioscrobbler.com/2.0/';

// --- ELEMENTOS DO HTML ---
const artistaInput = document.getElementById('artista-input');
const buscarBtn = document.getElementById('buscar-btn');
const resultadoDiv = document.getElementById('resultado');
const mensagemDiv = document.getElementById('mensagem');
const artistaImg = document.getElementById('artista-img');
const artistaNome = document.getElementById('artista-nome');
const artistaTags = document.getElementById('artista-tags');
const artistaBio = document.getElementById('artista-bio');
const topMusicasList = document.getElementById('top-musicas');
const topAlbunsList = document.getElementById('top-albuns');
const artistasSimilaresList = document.getElementById('artistas-similares');

// --- EVENT LISTENERS ---
buscarBtn.addEventListener('click', buscarArtista);
artistaInput.addEventListener('keyup', (event) => { if (event.key === "Enter") buscarArtista(); });

// --- FUNÇÃO PRINCIPAL DE BUSCA ---
async function buscarArtista() {
    const nomeDoArtista = artistaInput.value.trim();
    if (nomeDoArtista === '') return;

    resultadoDiv.classList.add('hidden');
    mostrarMensagem('Buscando...');

    try {
        const [infoRes, topTracksRes, topAlbumsRes, similarRes] = await Promise.all([
            fetch(`${apiUrlBase}?method=artist.getinfo&artist=${encodeURIComponent(nomeDoArtista)}&api_key=${apiKey}&format=json`),
            fetch(`${apiUrlBase}?method=artist.gettoptracks&artist=${encodeURIComponent(nomeDoArtista)}&api_key=${apiKey}&format=json`),
            fetch(`${apiUrlBase}?method=artist.gettopalbums&artist=${encodeURIComponent(nomeDoArtista)}&api_key=${apiKey}&format=json`),
            fetch(`${apiUrlBase}?method=artist.getsimilar&artist=${encodeURIComponent(nomeDoArtista)}&api_key=${apiKey}&format=json`)
        ]);

        const dataInfo = await infoRes.json();
        if (dataInfo.error) throw new Error(dataInfo.message);

        const dataTopTracks = await topTracksRes.json();
        const dataTopAlbums = await topAlbumsRes.json();
        const dataSimilar = await similarRes.json();
        
        exibirResultados(dataInfo.artist, dataTopTracks.toptracks.track, dataTopAlbums.topalbums.album, dataSimilar.similarartists.artist);

    } catch (error) {
        console.error('Erro na busca por artista:', error);
        mostrarMensagem(`Erro: ${error.message}.`);
    }
}

// --- FUNÇÕES DE EXIBIÇÃO ---
function exibirResultados(info, topTracks, topAlbums, similarArtists) {
    mostrarMensagem('', true);
    resultadoDiv.classList.remove('hidden');

    // Bloco 1: Informações do Artista
    artistaNome.textContent = info.name;
    let imageUrl = '';
    if (info.image && info.image.length > 0) imageUrl = info.image[info.image.length - 1]['#text'];
    if (imageUrl) { artistaImg.src = imageUrl; artistaImg.style.display = 'block'; } 
    else { artistaImg.style.display = 'none'; }
    
    artistaBio.innerHTML = info.bio.summary.split(', <a href')[0] + '.';
    
    artistaTags.innerHTML = '';
    info.tags.tag.forEach(tag => { const span = document.createElement('span'); span.textContent = tag.name; artistaTags.appendChild(span); });
    
    // Bloco 2: Colunas
    exibirTopMusicas(info.name, topTracks);
    exibirTopAlbuns(topAlbums);
    exibirArtistasSimilares(similarArtists);
    
    // Fundo
    atualizarFundoMusica(info.tags.tag[0]?.name);
}

function exibirTopMusicas(nomeArtista, tracks) {
    topMusicasList.innerHTML = '';
    (tracks || []).slice(0, 5).forEach(track => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `https://www.youtube.com/results?search_query=${encodeURIComponent(nomeArtista + ' ' + track.name)}`;
        a.textContent = track.name;
        a.target = "_blank";
        li.appendChild(a);
        topMusicasList.appendChild(li);
    });
}

function exibirTopAlbuns(albums) {
    topAlbunsList.innerHTML = '';
    (albums || []).slice(0, 5).forEach(album => {
        const li = document.createElement('li');
        li.textContent = album.name;
        topAlbunsList.appendChild(li);
    });
}

function exibirArtistasSimilares(artists) {
    artistasSimilaresList.innerHTML = '';
    (artists || []).slice(0, 5).forEach(artist => {
        const li = document.createElement('li');
        li.textContent = artist.name;
        li.addEventListener('click', () => {
            artistaInput.value = artist.name;
            buscarArtista();
        });
        artistasSimilaresList.appendChild(li);
    });
}

function atualizarFundoMusica(tag) {
    let gradient = 'linear-gradient(to top, #121212, #3a2251)';
    if (!tag) { document.body.style.background = gradient; return; }
    const lowerCaseTag = tag.toLowerCase();
    if (lowerCaseTag.includes('rock') || lowerCaseTag.includes('metal')) { gradient = 'linear-gradient(to top, #000000, #cb2d3e, #ef473a)'; }
    else if (lowerCaseTag.includes('electronic') || lowerCaseTag.includes('dance')) { gradient = 'linear-gradient(to top, #0f0c29, #302b63, #24243e)'; }
    else if (lowerCaseTag.includes('pop') || lowerCaseTag.includes('indie')) { gradient = 'linear-gradient(to top, #5614B0, #db2777)'; }
    else if (lowerCaseTag.includes('hip hop') || lowerCaseTag.includes('rap')) { gradient = 'linear-gradient(to top, #333333, #dd1818)'; }
    else if (lowerCaseTag.includes('jazz') || lowerCaseTag.includes('soul') || lowerCaseTag.includes('blues')) { gradient = 'linear-gradient(to top, #434343, #622774)'; }
    document.body.style.background = gradient;
}

function mostrarMensagem(texto, esconder = false) {
    if (esconder) {
        mensagemDiv.classList.add('hidden');
    } else {
        resultadoDiv.classList.add('hidden');
        mensagemDiv.textContent = texto;
        mensagemDiv.classList.remove('hidden');
    }
}