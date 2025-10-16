// Web Speech API - Tüm modern tarayıcılarda ücretsiz
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const mainRecognition = new SpeechRecognition();
const commandRecognition = new SpeechRecognition();

mainRecognition.lang = 'tr-TR';
mainRecognition.continuous = true;
mainRecognition.interimResults = true;

commandRecognition.lang = 'tr-TR';
commandRecognition.continuous = true;
commandRecognition.interimResults = false;

const startBtn = document.getElementById('startBtn');
const stopBtn = document.getElementById('stopBtn');
const clearBtn = document.getElementById('clearBtn');
const speakBtn = document.getElementById('speakBtn');
const voiceCommandModeCheckbox = document.getElementById('voiceCommandMode');
const startKeywordInput = document.getElementById('startKeyword');
const stopKeywordInput = document.getElementById('stopKeyword');
const statusEl = document.getElementById('status');
const partialEl = document.getElementById('partial');
const finalEl = document.getElementById('final');
const serverResponseEl = document.getElementById('serverResponse');

let autoStopEnabled = false;
let isListeningForCommands = false;
let isMainRecognitionActive = false;
let accumulatedText = ''; // Tüm metni biriktireceğimiz değişken

// Sunucuya metin gönder
async function sendTranscription(text) {
    try {
        statusEl.textContent = '📤 Metin sunucuya gönderiliyor...';
        const response = await fetch('/api/transcription', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: text })
        });

        if (!response.ok) throw new Error('Sunucu hatası');

        const result = await response.json();
        serverResponseEl.style.display = 'block';
        serverResponseEl.innerHTML = `
    <strong>✅ Sunucu Yanıtı:</strong><br />
    Başarılı: ${result.success}<br />
    Gönderilen karakter sayısı: ${result.length}<br />
    Zaman: ${new Date(result.timestamp).toLocaleString('tr-TR')}
    `;
        startToSpeakByResultAi(result.receivedText);

        statusEl.textContent = '✅ Metin başarıyla gönderildi!';
    } catch (error) {
        statusEl.textContent = '❌ Gönderme hatası: ' + error.message;
        serverResponseEl.style.display = 'block';
        serverResponseEl.innerHTML = `<strong>❌ Hata:</strong> ${error.message}`;
    }
}

// Ana tanıma (gerçek konuşma metni)
mainRecognition.onstart = () => {
    statusEl.textContent = '🎤 Dinleniyor... ("' + stopKeywordInput.value + '" diyerek durdurun)';
    startBtn.disabled = true;
    stopBtn.disabled = false;
    autoStopEnabled = true;
    isMainRecognitionActive = true;
    accumulatedText = ''; // Yeni kayıt başladığında sıfırla
    document.body.style.borderLeft = '8px solid #4caf50';
};

mainRecognition.onresult = (event) => {
    let interim = '';
    let final = '';

    for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
            final += transcript + ' ';
        } else {
            interim += transcript;
        }
    }

    if (interim) partialEl.textContent = interim;

    if (final) {
        const stopKeyword = stopKeywordInput.value.trim().toLowerCase();

        // Durma kelimesini kontrol et
        if (autoStopEnabled && stopKeyword && final.toLowerCase().includes(stopKeyword)) {
            // Durma kelimesini metinden çıkar
            const cleanedText = final.replace(new RegExp('\\b' + stopKeyword + '\\b', 'gi'), '').trim();

            // Temizlenmiş metni biriktir
            if (cleanedText) {
                accumulatedText += cleanedText + ' ';
            }

            // Ekranda göster (durma kelimesi olmadan)
            finalEl.textContent = accumulatedText.trim();
            partialEl.textContent = '';

            statusEl.textContent = '✅ "' + stopKeyword + '" algılandı - Durduruluyor...';
            mainRecognition.stop();
            autoStopEnabled = false;

            // Sunucuya gönder
            if (accumulatedText.trim()) {
                sendTranscription(accumulatedText.trim());
            }
        } else {
            // Normal metin ekleme
            accumulatedText += final;
            finalEl.textContent = accumulatedText;
            partialEl.textContent = '';
        }
    }
};

mainRecognition.onerror = (event) => {
    if (event.error !== 'aborted' && event.error !== 'no-speech') {
        statusEl.textContent = '❌ Hata: ' + event.error;
    }
    startBtn.disabled = false;
    stopBtn.disabled = true;
    autoStopEnabled = false;
    isMainRecognitionActive = false;
    document.body.style.borderLeft = 'none';
};

mainRecognition.onend = () => {
    startBtn.disabled = false;
    stopBtn.disabled = true;
    autoStopEnabled = false;
    isMainRecognitionActive = false;
    document.body.style.borderLeft = 'none';

    // Sesli komut modu aktifse tekrar komut dinlemeye başla
    if (voiceCommandModeCheckbox.checked && !isListeningForCommands) {
        startCommandListening();
    }
};

// Komut tanıma (sadece başla komutu için)
commandRecognition.onstart = () => {
    statusEl.textContent = '👂 "' + startKeywordInput.value + '" komutu bekleniyor...';
    isListeningForCommands = true;
    document.body.style.borderLeft = '8px solid #ff9800';
};

commandRecognition.onresult = (event) => {
    for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
            const transcript = event.results[i][0].transcript.toLowerCase();
            const startKeyword = startKeywordInput.value.trim().toLowerCase();

            if (transcript.includes(startKeyword)) {
                statusEl.textContent = '✅ "' + startKeyword + '" komutu algılandı!';
                commandRecognition.stop();
                isListeningForCommands = false;

                // Ana tanımayı başlat
                setTimeout(() => {
                    if (!isMainRecognitionActive) {
                        try {
                            mainRecognition.start();
                        } catch (e) {
                            console.error('Ana tanıma başlatılamadı:', e);
                        }
                    }
                }, 300);
            }
        }
    }
};

commandRecognition.onerror = (event) => {
    if (event.error !== 'aborted' && event.error !== 'no-speech') {
        console.error('Komut tanıma hatası:', event.error);
    }
};

commandRecognition.onend = () => {
    isListeningForCommands = false;
    document.body.style.borderLeft = 'none';

    // Sesli komut modu hala aktifse ve ana tanıma çalışmıyorsa, tekrar başlat
    if (voiceCommandModeCheckbox.checked && !isMainRecognitionActive) {
        setTimeout(() => {
            if (!isListeningForCommands && !isMainRecognitionActive) {
                startCommandListening();
            }
        }, 1000);
    }
};
function startToSpeakByResultAi(text) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'tr-TR';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    speechSynthesis.speak(utterance);
}

function startCommandListening() {
    if (!voiceCommandModeCheckbox.checked) return;
    try {
        commandRecognition.start();
    } catch (e) {
        console.error('Komut dinleme başlatılamadı:', e);
        setTimeout(startCommandListening, 1000);
    }
}

// Sayfa yüklenince sesli komut modunu başlat
window.addEventListener('load', () => {
    if (voiceCommandModeCheckbox.checked) {
        setTimeout(startCommandListening, 1000);
    }
});

// Sesli komut modu checkbox değişikliği
voiceCommandModeCheckbox.addEventListener('change', () => {
    if (voiceCommandModeCheckbox.checked) {
        if (!isMainRecognitionActive && !isListeningForCommands) {
            startCommandListening();
        }
    } else {
        if (isListeningForCommands) {
            commandRecognition.stop();
            isListeningForCommands = false;
        }
        statusEl.textContent = 'Sesli komut modu devre dışı';
    }
});

// Manuel butonlar
startBtn.addEventListener('click', () => {
    try {
        if (isListeningForCommands) {
            commandRecognition.stop();
            isListeningForCommands = false;
        }
        mainRecognition.start();
    } catch (e) {
        statusEl.textContent = '❌ Hata: ' + e.message;
    }
});

stopBtn.addEventListener('click', () => {
    autoStopEnabled = false;
    mainRecognition.stop();

    // Manuel durdurma durumunda da sunucuya gönder
    if (accumulatedText.trim()) {
        sendTranscription(accumulatedText.trim());
    }
});

clearBtn.addEventListener('click', () => {
    finalEl.textContent = '';
    partialEl.textContent = '';
    accumulatedText = '';
    serverResponseEl.style.display = 'none';
});

// Text-to-Speech
speakBtn.addEventListener('click', () => {
    const text = finalEl.textContent.trim() || 'Merhaba, bu ücretsiz bir ses sentezleme testidir.';
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'tr-TR';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    speechSynthesis.speak(utterance);
});