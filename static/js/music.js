const trackButtons = Array.from(document.querySelectorAll('.track-pill'));
const miniPlayer = document.getElementById('mini-player');
const nowPlayingTitle = document.getElementById('now-playing-title');
const timeDisplay = document.getElementById('time-display');
const progressBar = document.getElementById('progress-bar');
const togglePlayBtn = document.getElementById('toggle-play-btn');
const stopBtn = document.getElementById('stop-btn');

const audio = new Audio();
let currentIndex = -1;
let isPlaying = false;

function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function resetAllButtons() {
    trackButtons.forEach(btn => {
        btn.classList.remove('playing');
        btn.querySelector('.track-status').textContent = '▶';
    });
}

function playTrackByIndex(index) {
    if (index < 0 || index >= trackButtons.length) {
        stopAll();
        return;
    }

    const button = trackButtons[index];
    const src = button.dataset.src;
    const title = button.dataset.title;

    resetAllButtons();
    currentIndex = index;
    button.classList.add('playing');
    button.querySelector('.track-status').textContent = '⏸';

    nowPlayingTitle.textContent = title;
    timeDisplay.textContent = '0:00 / 0:00';
    progressBar.value = 0;
    miniPlayer.classList.remove('hidden');
    togglePlayBtn.textContent = '⏸';

    audio.src = src;
    audio.play()
        .then(() => {
            isPlaying = true;
        })
        .catch(err => {
            console.error(`Gagal memutar ${src}:`, err);
            alert(`File audio tidak ditemukan atau gagal dimuat:\n${src}`);
            stopAll();
        });
}

function pauseCurrent() {
    audio.pause();
    isPlaying = false;
    togglePlayBtn.textContent = '▶';
    if (currentIndex !== -1) {
        trackButtons[currentIndex].querySelector('.track-status').textContent = '▶';
    }
}

function resumeCurrent() {
    audio.play();
    isPlaying = true;
    togglePlayBtn.textContent = '⏸';
    if (currentIndex !== -1) {
        trackButtons[currentIndex].querySelector('.track-status').textContent = '⏸';
    }
}

function stopAll() {
    audio.pause();
    audio.currentTime = 0;
    isPlaying = false;
    resetAllButtons();
    currentIndex = -1;
    miniPlayer.classList.add('hidden');
}

// Event klik pada setiap pil track
trackButtons.forEach((button, index) => {
    button.addEventListener('click', () => {
        if (currentIndex === index) {
            isPlaying ? pauseCurrent() : resumeCurrent();
        } else {
            playTrackByIndex(index);
        }
    });
});

// Update durasi dan progress bar secara real-time
audio.addEventListener('timeupdate', () => {
    if (audio.duration) {
        progressBar.value = (audio.currentTime / audio.duration) * 100;
        timeDisplay.textContent = `${formatTime(audio.currentTime)} / ${formatTime(audio.duration)}`;
    }
});

// Otomatis lanjut ke track berikutnya saat selesai
audio.addEventListener('ended', () => {
    if (currentIndex + 1 < trackButtons.length) {
        playTrackByIndex(currentIndex + 1);
    } else {
        stopAll();
    }
});

// Geser progress bar (seek)
progressBar.addEventListener('input', () => {
    if (audio.duration) {
        audio.currentTime = (progressBar.value / 100) * audio.duration;
    }
});

// Kontrol tombol di Mini Player
togglePlayBtn.addEventListener('click', () => {
    if (currentIndex === -1) return;
    isPlaying ? pauseCurrent() : resumeCurrent();
});

stopBtn.addEventListener('click', stopAll);