class Foto {
    constructor(url, legenda, lat, lon) {
        this.url = url;
        this.legenda = legenda;
        this.localizacao = { lat, lon };
        this.dataCriacao = new Date();
    }
    obterCoordenadas() {
        return `Lat: ${this.localizacao.lat.toFixed(2)}, Lon: ${this.localizacao.lon.toFixed(2)}`;
    }
}

const obterLocalizacao = () => {
    return new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
            (pos) => resolve(pos.coords),
            (err) => reject("Acesso à localização negado")
        );
    });
};

async function iniciarCamera(videoElement) {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        videoElement.srcObject = stream;
        videoElement.play();
    } catch (err) {
        console.error("Erro ao acessar a câmera: ", err);
    };
};

const btn = document.querySelector("#btn-adicionar");
const galeria = document.querySelector("#galeria");
const btnGps = document.querySelector("#btn-gps");

btnGps.addEventListener('click', (e) => {
    e.preventDefault();
    btnGps.textContent = "Buscando...";

    obterLocalizacao()
        .then(coords => {
            document.querySelector("#ipt-lat").value = coords.latitude;
            document.querySelector("#ipt-lon").value = coords.longitude;
            btnGps.textContent = "📍 Usar Localização Atual";
        })
        .catch(erro => {
            alert(erro);
            btnGps.textContent = "📍 Usar Localização Atual";
        });
});

btn.addEventListener('click', () => {
    const url = document.querySelector("#ipt-url").value;
    const legenda = document.querySelector("#ipt-legenda").value;
    const lat = parseFloat(document.querySelector("#ipt-lat").value) || 0;
    const lon = parseFloat(document.querySelector("#ipt-lon").value) || 0;

    if (!url || !legenda) return alert("Por favor, insira a URL e a legenda");

    const novaFoto = new Foto(url, legenda, lat, lon);

    const card = document.createElement('div');
    card.className = 'card-foto';

    card.innerHTML = `
    <img src="${novaFoto.url}" alt="${novaFoto.legenda}">
    <div class="card-info">
        <h3>${novaFoto.legenda}</h3>
        <div>
            📍 Lat: ${novaFoto.localizacao.lat} | Lon: ${novaFoto.localizacao.lon}
        </div>
    </div>
    `;

    galeria.prepend(card);
    document.querySelectorAll('.form-card input').forEach(i => i.value = "");
});

class Galeria {
    constructor(containerId) {
        this.fotos = [];
        this.container = document.getElementById(containerId);
    }

    adicionarFoto(novaFoto) {
        this.fotos.push(novaFoto);
        this.renderizar();
    }

    renderizar() {
        this.container.innerHTML = "";

        this.fotos.forEach(foto => {
            const card = document.createElement('div');
            card.className = 'foto-card';
            card.innerHTML = `
                <img src="${foto.url}" alt="${foto.legenda}">
                <p><strong>${foto.legenda}</strong></p>
                <small>${foto.obterCoordenadas()}</small>
            `;
            this.container.appendChild(card);
        });
    }
}

const minhaGaleria = new Galeria('galeria-container');
const video = document.getElementById('webcam');
const canvas = document.getElementById('canvas');

iniciarCamera(video);

document.getElementById('btn-capturar').addEventListener('click', async () => {
    const legenda = document.getElementById('legenda').value;

    const coords = await obterLocalizacao();

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    const imagemURL = canvas.toDataURL('image/png');

    const novaFoto = new Foto(imagemURL, legenda, coords.latitude, coords.longitude);

    minhaGaleria.adicionarFoto(novaFoto);
    document.getElementById('legenda').value = "";
});