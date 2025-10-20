const apiKey = '84f92e4c21497438420b73472b0e21c9';

const cidadeInput = document.getElementById('cidade-input');
const buscarBtn = document.getElementById('buscar-btn');

const cidadeDisplay = document.getElementById('cidade');
const temperaturaDisplay = document.getElementById('temperatura');

buscarBtn.addEventListener('click', function() {
    
    const nomeCidade = cidadeInput.value;

    if (nomeCidade === "") {
        alert("Por favor, digite o nome de uma cidade.");
        return; 
    }

    const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${nomeCidade}&appid=${apiKey}`;

    fetch(apiUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error('Cidade não encontrada');
            }
            return response.json();
        })
        .then(data => {
            cidadeDisplay.innerText = data.name;
            const tempCelsius = data.main.temp - 273.15;
            temperaturaDisplay.innerText = `${tempCelsius.toFixed(1)} °C`;
        })
        .catch(error => {
            console.error("Erro na busca:", error);
            alert("Não foi possível encontrar o clima para esta cidade. Tente novamente.");
        });
});