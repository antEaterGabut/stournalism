(function () {
    const STORAGE_KEY = 'stornalism_visited';
    const DISPLAY_DURATION = 1800; // Lama loading screen tampil (1.8 detik)
    const MAX_WAIT_TIME = 3500;    // Batas maksimal paksa buka jika aset lambat (3.5 detik)
    const FADE_DURATION = 800;     // Harus sama dengan durasi transition di CSS

    let hasVisited = false;
    let isRevealed = false;

    // 1. Cek status kunjungan secepat mungkin
    try {
        hasVisited = localStorage.getItem(STORAGE_KEY) === 'true';
        if (hasVisited) {
            document.documentElement.classList.add('already-visited');
        }
    } catch (e) {}

    // 2. Fungsi utama untuk menghilangkan loading screen & memunculkan home
    function showMainContent() {
        if (isRevealed) return; // Cegah dijalankan dua kali
        isRevealed = true;

        const loadingScreen = document.querySelector('.loading-screen');

        if (document.body) {
            document.body.classList.add('content-ready');
            document.body.style.overflow = '';
        }

        if (loadingScreen) {
            loadingScreen.classList.add('fade-out');
            setTimeout(() => {
                loadingScreen.style.display = 'none';
                loadingScreen.remove();
            }, FADE_DURATION);
        }

        try {
            localStorage.setItem(STORAGE_KEY, 'true');
        } catch (e) {}
    }

    // 3. Jalankan logika setelah HTML siap
    function initLoader() {
        const loadingScreen = document.querySelector('.loading-screen');

        if (hasVisited) {
            if (loadingScreen) {
                loadingScreen.style.display = 'none';
                loadingScreen.remove();
            }
            document.body.classList.add('content-ready');
            return;
        }

        document.body.style.overflow = 'hidden';

        // Jalankan timer normal setelah seluruh aset selesai dimuat
        if (document.readyState === 'complete') {
            setTimeout(showMainContent, DISPLAY_DURATION);
        } else {
            window.addEventListener('load', () => {
                setTimeout(showMainContent, DISPLAY_DURATION);
            }, { once: true });

            // FAIL-SAFE: Paksa hilangkan loading screen jika ada font/gambar yang macet
            setTimeout(showMainContent, MAX_WAIT_TIME);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initLoader, { once: true });
    } else {
        initLoader();
    }
})();