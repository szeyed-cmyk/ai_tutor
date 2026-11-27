// AI Tutor BD - Chat with Voice Input + Language Selection + Mobile TTS
const chatContainer = document.getElementById('chatContainer');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const voiceBtn = document.getElementById('voiceBtn');
const voiceStatus = document.getElementById('voiceStatus');
const classSelect = document.getElementById('classSelect');
const subjectSelect = document.getElementById('subjectSelect');
const languageSelect = document.getElementById('languageSelect');

let history = [];
let recognition = null;
let isListening = false;

// Check browser support for Speech Recognition
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

function initSpeechRecognition() {
    if (!SpeechRecognition) {
        voiceBtn.style.display = 'none';
        voiceStatus.textContent = 'ভয়েস ইনপুট এই ব্রাউজারে সমর্থিত নয়';
        return;
    }

    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
        isListening = true;
        voiceBtn.classList.add('listening');
        voiceBtn.textContent = '⏹️';
        voiceStatus.textContent = languageSelect.value === 'bn' ? 'শুনছি...' : 'Listening...';
    };

    recognition.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
            transcript += event.results[i][0].transcript;
        }
        messageInput.value = transcript;
    };

    recognition.onend = () => {
        isListening = false;
        voiceBtn.classList.remove('listening');
        voiceBtn.textContent = '🎤';
        voiceStatus.textContent = '';
        if (messageInput.value.trim()) {
            setTimeout(() => sendMessage(), 300);
        }
    };

    recognition.onerror = (event) => {
        isListening = false;
        voiceBtn.classList.remove('listening');
        voiceBtn.textContent = '🎤';
        if (event.error === 'not-allowed') {
            voiceStatus.textContent = 'মাইক্রোফোন অনুমতি দিন';
        } else if (event.error === 'no-speech') {
            voiceStatus.textContent = languageSelect.value === 'bn' ? 'কথা শুনতে পাইনি' : 'No speech detected';
        } else {
            voiceStatus.textContent = 'ত্রুটি: ' + event.error;
        }
        setTimeout(() => { voiceStatus.textContent = ''; }, 3000);
    };
}

function startListening() {
    if (!recognition) return;
    if (isListening) {
        recognition.stop();
        return;
    }
    recognition.lang = languageSelect.value === 'bn' ? 'bn-BD' : 'en-US';
    try {
        recognition.start();
    } catch (e) {
        console.error(e);
    }
}

function addMessage(role, content) {
    const div = document.createElement('div');
    div.className = `message ${role}`;
    const roleLabel = role === 'user' 
        ? (languageSelect.value === 'bn' ? 'আপনি' : 'You')
        : (languageSelect.value === 'bn' ? 'AI টিউটর' : 'AI Tutor');
    
    div.innerHTML = `<div class="role">${roleLabel}</div><div class="text">${content.replace(/\n/g, '<br>')}</div>`;
    
    // Add speaker button for AI messages (important for mobile)
    if (role === 'ai') {
        const speakBtn = document.createElement('button');
        speakBtn.className = 'speak-btn';
        speakBtn.innerHTML = '🔊';
        speakBtn.title = languageSelect.value === 'bn' ? 'শুনুন' : 'Listen';
        speakBtn.onclick = () => speakText(content);
        div.appendChild(speakBtn);
    }
    
    chatContainer.appendChild(div);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function clearWelcome() {
    const welcome = chatContainer.querySelector('.welcome-message');
    if (welcome) welcome.remove();
}

// Improved TTS for mobile
function speakText(text) {
    if (!window.speechSynthesis) {
        alert(languageSelect.value === 'bn' ? 'এই ব্রাউজারে ভয়েস সমর্থিত নয়' : 'Speech not supported in this browser');
        return;
    }
    
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = languageSelect.value === 'bn' ? 'bn-BD' : 'en-US';
    utterance.rate = 0.9;
    utterance.pitch = 1;
    
    // Try to pick a better voice if available
    const voices = window.speechSynthesis.getVoices();
    const targetLang = languageSelect.value === 'bn' ? 'bn' : 'en';
    const preferredVoice = voices.find(v => v.lang.startsWith(targetLang) && v.localService) 
                        || voices.find(v => v.lang.startsWith(targetLang));
    if (preferredVoice) {
        utterance.voice = preferredVoice;
    }
    
    utterance.onerror = (e) => {
        console.warn('TTS error:', e);
    };
    
    // On mobile, speech must be triggered by user gesture (speaker button does this)
    window.speechSynthesis.speak(utterance);
}

// Load voices (needed on some browsers)
if (window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = () => {
        // Voices loaded
    };
}

async function sendMessage() {
    const message = messageInput.value.trim();
    if (!message) return;

    clearWelcome();
    addMessage('user', message);
    messageInput.value = '';
    sendBtn.disabled = true;
    sendBtn.textContent = languageSelect.value === 'bn' ? 'পাঠানো হচ্ছে...' : 'Sending...';

    const payload = {
        message: message,
        class_level: classSelect.value,
        subject: subjectSelect.value,
        language: languageSelect.value,
        history: history
    };

    try {
        const res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        
        if (res.ok) {
            addMessage('ai', data.reply);
            history.push({ role: 'user', content: message });
            history.push({ role: 'assistant', content: data.reply });
            if (history.length > 8) history = history.slice(-8);
            
            // Auto-speak only on desktop (mobile needs user tap due to browser policy)
            if (window.innerWidth > 640 && window.speechSynthesis) {
                setTimeout(() => speakText(data.reply), 300);
            }
        } else {
            addMessage('ai', '❌ ' + (data.detail || 'Error'));
        }
    } catch (err) {
        addMessage('ai', languageSelect.value === 'bn' ? '❌ সংযোগ ব্যর্থ।' : '❌ Connection failed.');
    }

    sendBtn.disabled = false;
    sendBtn.textContent = languageSelect.value === 'bn' ? 'পাঠান' : 'Send';
}

// Initialize
initSpeechRecognition();

voiceBtn.addEventListener('click', startListening);
sendBtn.addEventListener('click', sendMessage);
messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

languageSelect.addEventListener('change', () => {
    messageInput.placeholder = languageSelect.value === 'bn' 
        ? 'আপনার প্রশ্ন লিখুন বা মাইক চাপুন...' 
        : 'Type your question or press mic...';
    sendBtn.textContent = languageSelect.value === 'bn' ? 'পাঠান' : 'Send';
});