document.addEventListener('DOMContentLoaded', () => {
    const vini = document.querySelector('.vini');
    const grid = document.querySelector('.grid');
    const alert = document.querySelector('#alert');
    const corazones = document.querySelectorAll('#vidas span');

    let position = 0;
    let estaBotant = false;
    let vidas = 3;
    let juegoTerminado = false;
    let musicaIniciada = false;
    let audioContext;
    let masterGain;

    const hamburguesa = document.createElement('div');
    hamburguesa.classList.add('hamburguesa');
    grid.appendChild(hamburguesa);

    const espatula = document.createElement('div');
    espatula.classList.add('espatula');
    grid.appendChild(espatula);

    function control(tecla) {
        iniciarMusica();

        if (juegoTerminado) {
            return;
        }

        if (tecla.code === 'Space' && !estaBotant) {
            saltar();
        }

        if (tecla.key.toLowerCase() === 'a') {
            humanizar();
        }

        if (tecla.key.toLowerCase() === 'b') {
            volverNormal();
        }
    }

    function iniciarMusica() {
        if (musicaIniciada) {
            return;
        }

        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        masterGain = audioContext.createGain();
        masterGain.gain.value = 0.08;
        masterGain.connect(audioContext.destination);
        musicaIniciada = true;

        const notas = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23];
        let paso = 0;

        setInterval(() => {
            if (juegoTerminado) {
                return;
            }

            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();
            osc.type = 'triangle';
            osc.frequency.value = notas[paso % notas.length];
            gain.gain.setValueAtTime(0, audioContext.currentTime);
            gain.gain.linearRampToValueAtTime(0.2, audioContext.currentTime + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.28);
            osc.connect(gain);
            gain.connect(masterGain);
            osc.start();
            osc.stop(audioContext.currentTime + 0.3);
            paso++;
        }, 320);
    }

    function reproducirSonido(tipo) {
        if (!audioContext) {
            return;
        }

        const osc = audioContext.createOscillator();
        const gain = audioContext.createGain();
        osc.connect(gain);
        gain.connect(audioContext.destination);

        if (tipo === 'bueno') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(520, audioContext.currentTime);
            osc.frequency.exponentialRampToValueAtTime(1040, audioContext.currentTime + 0.18);
            gain.gain.setValueAtTime(0.25, audioContext.currentTime);
        } else {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(180, audioContext.currentTime);
            osc.frequency.exponentialRampToValueAtTime(70, audioContext.currentTime + 0.28);
            gain.gain.setValueAtTime(0.28, audioContext.currentTime);
        }

        gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.3);
        osc.start();
        osc.stop(audioContext.currentTime + 0.32);
    }

    function actualizarVidas() {
        corazones.forEach((corazon, index) => {
            corazon.style.opacity = index < vidas ? '1' : '0.2';
        });
    }

    function perderVida() {
        vidas--;
        reproducirSonido('malo');
        actualizarVidas();

        if (vidas <= 0) {
            juegoTerminado = true;
            vini.style.display = 'none';
            alert.textContent = 'Has perdido';
        }
    }

    function humanizar() {
        vini.style.backgroundImage = "url('./bobi.png')";
        vini.style.height = '160px';
    }

    function volverNormal() {
        vini.style.backgroundImage = "url('./patrici.png')";
        vini.style.height = '214px';
    }

    function saltar() {
        let count = 0;
        estaBotant = true;

        const puja = setInterval(() => {
            if (count === 16) {
                clearInterval(puja);

                const baixa = setInterval(() => {
                    if (count === 0) {
                        clearInterval(baixa);
                        position = 0;
                        vini.style.bottom = position + 'px';
                        estaBotant = false;
                        return;
                    }

                    position -= 7;
                    count--;
                    vini.style.bottom = position + 'px';
                }, 25);

                return;
            }

            position += 14;
            count++;
            vini.style.bottom = position + 'px';
        }, 18);
    }

    function moverHamburguesa() {
        let posicio = window.innerWidth;
        let recogida = false;

        const mueve = setInterval(() => {
            if (juegoTerminado) {
                clearInterval(mueve);
                return;
            }

            if (posicio < -160) {
                posicio = window.innerWidth;
                recogida = false;
            }

            if (!recogida && posicio > 0 && posicio < 120 && position < 55) {
                reproducirSonido('bueno');
                recogida = true;
                posicio = window.innerWidth;
            }

            posicio -= 10;
            hamburguesa.style.left = posicio + 'px';
        }, 20);
    }

    function moverEspatula() {
        let posicio = window.innerWidth + 700;
        let golpeada = false;

        const mueve = setInterval(() => {
            if (juegoTerminado) {
                clearInterval(mueve);
                return;
            }

            if (posicio < -160) {
                posicio = window.innerWidth + 700;
                golpeada = false;
            }

            if (!golpeada && posicio > 0 && posicio < 120 && position < 150) {
                perderVida();
                golpeada = true;
                posicio = window.innerWidth + 700;
            }

            posicio -= 10;
            espatula.style.left = posicio + 'px';
        }, 20);
    }

    document.addEventListener('keydown', control);
    moverHamburguesa();
    moverEspatula();
});
