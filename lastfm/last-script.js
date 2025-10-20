const apiKey = '458c047162fc8d8fa7bae17c5cd36be1';
const apiUrlBase = 'https://ws.audioscrobbler.com/2.0/';

const artistaInput = document.getElementById('artista-input');
const buscarBtn = document.getElementById('buscar-btn');
const resultadoDiv = document.getElementById('resultado');
const mensagemDiv = document.getElementById('mensagem');

const artistaImg = document.getElementById('artista-img');
const artistaNome = document.getElementById('artista-nome');
const artistaTags = document.getElementById('artista-tags');
const artistaBio = document.getElementById('artista-bio');
const topMusicasList = document.getElementById('top-musicas');
const artistasSimilaresList = document.getElementById('artistas-similares');


buscarBtn.addEventListener('click', buscarArtista);
artistaInput.addEventListener('keyup', (event) => {
    if (event.key === "Enter") {
        buscarArtista();
    }
});


async function buscarArtista() {
    const nomeDoArtista = artistaInput.value.trim();

    if (nomeDoArtista === '') {
        mostrarMensagem('Por favor, digite o nome de um artista.');
        return;
    }

    resultadoDiv.classList.add('hidden');
    mostrarMensagem('Buscando informações...');

    try {
        const [info, topTracks, similar] = await Promise.all([
            fetch(`${apiUrlBase}?method=artist.getinfo&artist=${nomeDoArtista}&api_key=${apiKey}&format=json`),
            fetch(`${apiUrlBase}?method=artist.gettoptracks&artist=${nomeDoArtista}&api_key=${apiKey}&format=json`),
            fetch(`${apiUrlBase}?method=artist.getsimilar&artist=${nomeDoArtista}&api_key=${apiKey}&format=json`)
        ]);

        const dataInfo = await info.json();
        const dataTopTracks = await topTracks.json();
        const dataSimilar = await similar.json();
        
        if (dataInfo.error) {
            throw new Error(dataInfo.message);
        }

        exibirResultados(dataInfo.artist, dataTopTracks.toptracks.track, dataSimilar.similarartists.artist);

    } catch (error) {
        console.error('Erro na busca:', error);
        mostrarMensagem(`Erro: ${error.message}. Verifique o nome do artista e tente novamente.`);
    }
}


function exibirResultados(info, topTracks, similarArtists) {
    mensagemDiv.textContent = '';
    resultadoDiv.classList.remove('hidden');

    artistaNome.textContent = info.name;
    artistaImg.src = info.image[3]['#text'] || '';
    artistaBio.innerHTML = info.bio.summary.split(', <a href')[0] + '.';

    artistaTags.innerHTML = '';
    info.tags.tag.forEach(tag => {
        const span = document.createElement('span');
        span.textContent = tag.name;
        artistaTags.appendChild(span);
    });

    topMusicasList.innerHTML = '';
    topTracks.slice(0, 10).forEach(track => {
        const li = document.createElement('li');
        li.textContent = track.name;
        topMusicasList.appendChild(li);
    });
    
    artistasSimilaresList.innerHTML = '';
    similarArtists.slice(0, 10).forEach(artist => {
        const li = document.createElement('li');
        li.textContent = artist.name;
        li.addEventListener('click', () => {
            artistaInput.value = artist.name;
            buscarArtista();
        });
        artistasSimilaresList.appendChild(li);
    });
}

function mostrarMensagem(texto) {
    resultadoDiv.classList.add('hidden');
    mensagemDiv.textContent = texto;
}