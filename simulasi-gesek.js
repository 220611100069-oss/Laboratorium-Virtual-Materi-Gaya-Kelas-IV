/**
 * Simulasi Gaya Gesek
 * Laboratorium Virtual SD
 * Author: Frissenda Septrianur Marinda Karno Putri - 220611100069
 */

const simulasiGesek = {
    // State
    permukaan: null,
    kendaraan: 'mobil',  // Default: mobil
    isRunning: false,
    posisi: 50,
    kecepatan: 0,
    animationFrame: null,
    startTime: 0,
    elapsedMs: 0,
    timerInterval: null,
    catatanWaktu: {
        tanah: null,
        aspal: null
    },

    // Config
    config: {
        // Aspal dibuat lebih cepat, tanah lebih lambat
        tanah: { gesek: 0.8, kecepatan: 2.2 },
        aspal: { gesek: 0.3, kecepatan: 4.8 }
    },

    // Init
    init: function() {
        this.mobil = document.getElementById('mobil');
        this.surfaceImg = document.getElementById('surfaceImg');
        this.simulationArea = document.getElementById('simulationArea');
        this.resultText = document.getElementById('resultText');
        this.surfacePlaceholder = document.getElementById('surfacePlaceholder');
        
        const self = this;
        this.mobil.addEventListener('click', function() {
            if (!self.isRunning) {
                self.jalankanMobil();
            }
        });

        this.setupDragAndDrop();
        this.reset();
    },

    setupDragAndDrop: function() {
        const self = this;
        const draggables = document.querySelectorAll('.draggable-item');
        let draggedItem = null;
        let clone = null;

        function onPointerMove(e) {
            if (clone) {
                clone.style.left = e.clientX + 'px';
                clone.style.top = e.clientY + 'px';
            }
        }

        function onPointerUp(e) {
            document.removeEventListener('pointermove', onPointerMove);
            document.removeEventListener('pointerup', onPointerUp);
            
            if (clone && draggedItem) {
                const rect = self.simulationArea.getBoundingClientRect();
                
                // Cek apakah didrop di area simulasi
                if (e.clientX >= rect.left && e.clientX <= rect.right &&
                    e.clientY >= rect.top && e.clientY <= rect.bottom) {
                    
                    const type = draggedItem.dataset.type;
                    const value = draggedItem.dataset.value;

                    if (type === 'surface') {
                        self.pilihPermukaan(value);
                    } else if (type === 'vehicle') {
                        self.pilihKendaraan(value);
                    }
                }
                
                clone.remove();
                clone = null;
                draggedItem = null;
            }
        }

        draggables.forEach(function(draggable) {
            draggable.addEventListener('pointerdown', function(e) {
                e.preventDefault();
                draggedItem = draggable;
                
                clone = document.createElement('div');
                clone.className = 'drag-clone';
                const img = draggable.querySelector('img').cloneNode();
                clone.appendChild(img);
                clone.style.left = e.clientX + 'px';
                clone.style.top = e.clientY + 'px';
                document.body.appendChild(clone);
                
                document.addEventListener('pointermove', onPointerMove);
                document.addEventListener('pointerup', onPointerUp);
            });
        });
    },

    // Pilih Permukaan (Tanah/Aspal)
    pilihPermukaan: function(type) {
        if (this.isRunning) return;
        
        this.permukaan = type;
        
        // Sembunyikan placeholder, tampilkan background
        if (this.surfacePlaceholder) this.surfacePlaceholder.style.display = 'none';
        document.getElementById('surfaceBackground').style.opacity = '1';

        document.getElementById('indicatorTanah').style.display = 'none';
        document.getElementById('indicatorAspal').style.display = 'none';
        document.getElementById('optionTanah').classList.remove('selected');
        document.getElementById('optionAspal').classList.remove('selected');
        
        document.getElementById('indicator' + type.charAt(0).toUpperCase() + type.slice(1)).style.display = 'block';
        document.getElementById('option' + type.charAt(0).toUpperCase() + type.slice(1)).classList.add('selected');
        this.surfaceImg.src = 'asset/' + type + '.png';
        this.simulationArea.setAttribute('data-surface', type);
        
        const vehicleText = this.kendaraan ? 'Klik kendaraan di area simulasi untuk menjalankannya!' : 'Sekarang seret kendaraan ke area simulasi!';
        this.resultText.innerHTML = this.createResultUI(
            '✅ Permukaan Dipilih',
            type === 'tanah' ? '🌾 Tanah' : '🛣️ Aspal',
            vehicleText
        );
    },

    // Pilih Kendaraan (Mobil/Motor)
    pilihKendaraan: function(type) {
        if (this.isRunning) return;
        
        this.kendaraan = type;
        
        // Tampilkan mobil
        this.mobil.style.display = 'block';
        
        // Update UI selection
        document.getElementById('indicatorMobil').style.display = 'none';
        document.getElementById('indicatorMotor').style.display = 'none';
        document.getElementById('optionMobil').classList.remove('selected');
        document.getElementById('optionMotor').classList.remove('selected');
        
        document.getElementById('indicator' + type.charAt(0).toUpperCase() + type.slice(1)).style.display = 'block';
        document.getElementById('option' + type.charAt(0).toUpperCase() + type.slice(1)).classList.add('selected');
        
        // Update gambar kendaraan di simulasi
        const mobilEl = document.getElementById('mobil');
        const imgEl = mobilEl.querySelector('img');
        
        imgEl.src = 'asset/' + type + '.png';
        imgEl.alt = type.charAt(0).toUpperCase() + type.slice(1);
        
        // Update class untuk styling berbeda (motor lebih kecil)
        if (type === 'motor') {
            mobilEl.classList.add('motor');
        } else {
            mobilEl.classList.remove('motor');
        }
        
        // Update result text
        if (this.permukaan) {
            this.resultText.innerHTML = this.createResultUI(
                '✅ Kendaraan Siap',
                (type === 'mobil' ? '🚗 Mobil' : '🏍️ Motor') + ' di permukaan ' + 
                (this.permukaan === 'tanah' ? '🌾 Tanah' : '🛣️ Aspal'),
                'Klik kendaraan tersebut untuk melihatnya bergerak!'
            );
        } else {
            this.resultText.innerHTML = this.createResultUI(
                '✅ Kendaraan Dipilih',
                (type === 'mobil' ? '🚗 Mobil' : '🏍️ Motor'),
                'Jangan lupa seret permukaan ke area simulasi, lalu klik kendaraan untuk mulai!'
            );
        }
    },

    // Jalankan Mobil/Motor
    jalankanMobil: function() {
        if (!this.permukaan || !this.kendaraan || this.isRunning) {
            if (!this.permukaan) {
                this.resultText.innerHTML = this.createResultUI(
                    '⚠️ Peringatan',
                    'Permukaan Belum Dipilih',
                    'Silakan seret permukaan (Tanah/Aspal) terlebih dahulu!'
                );
            }
            return;
        }
        
        this.isRunning = true;
        this.kecepatan = this.config[this.permukaan].kecepatan;
        this.startTime = performance.now();
        this.elapsedMs = 0;
        this.mulaiStopwatch();
        
        this.animate();
    },

    // Animation Loop
    animate: function() {
        const self = this;
        const finishLine = document.getElementById('finishLine');
        const finishX = finishLine.offsetLeft - 90;
        
        function step() {
            if (self.posisi >= finishX) {
                self.posisi = finishX;
                self.mobil.style.left = self.posisi + 'px';
                self.isRunning = false;
                self.elapsedMs = performance.now() - self.startTime;
                self.hentikanStopwatch();
                self.tampilkanHasil();
                return;
            }

            // Gerak konstan agar kendaraan pasti mencapai finish.
            // Perbedaan waktu ditentukan oleh kecepatan tiap permukaan.
            self.posisi += self.kecepatan;
            self.mobil.style.left = self.posisi + 'px';
            
            self.animationFrame = requestAnimationFrame(step);
        }
        
        step();
    },

    // Tampilkan Hasil
    tampilkanHasil: function() {
        const isTanah = this.permukaan === 'tanah';
        const kendaraanLabel = this.kendaraan === 'mobil' ? '🚗 Mobil' : '🏍️ Motor';
        const waktuDetik = this.formatDetik(this.elapsedMs);
        this.catatanWaktu[this.permukaan] = waktuDetik;
        const perbandinganWaktu = this.getPerbandinganWaktuHTML();
        
        this.resultText.innerHTML = this.createResultUI(
            (isTanah ? '🌾' : '🛣️') + ' Permukaan ' + (isTanah ? 'Tanah' : 'Aspal'),
            kendaraanLabel + ' • Gaya gesek: ' + (isTanah ? 'BESAR' : 'KECIL') +
            ' • Kecepatan: ' + (isTanah ? 'LAMBAT' : 'CEPAT'),
            '⏱️ Stopwatch: <span class="highlight">' + waktuDetik + ' detik</span><br><br>' +
            (isTanah 
                ? 'Tanah yang kasar menghasilkan gaya gesek lebih besar, sehingga ' + this.kendaraan + ' bergerak lebih lambat.' 
                : 'Aspal yang halus menghasilkan gaya gesek lebih kecil, sehingga ' + this.kendaraan + ' bergerak lebih cepat.') +
            perbandinganWaktu
        );
    },

    // Reset
    reset: function() {
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
        
        this.posisi = 50;
        this.kecepatan = 0;
        this.isRunning = false;
        this.hentikanStopwatch();
        this.elapsedMs = 0;
        this.permukaan = null;
        this.kendaraan = null;
        
        // Reset kendaraan
        this.mobil.style.transition = 'left 0.5s ease';
        this.mobil.style.left = '50px';
        this.mobil.style.display = 'none';
        
        setTimeout(() => {
            this.mobil.style.transition = '';
        }, 500);

        // Reset UI
        document.getElementById('indicatorTanah').style.display = 'none';
        document.getElementById('indicatorAspal').style.display = 'none';
        document.getElementById('optionTanah').classList.remove('selected');
        document.getElementById('optionAspal').classList.remove('selected');
        
        document.getElementById('indicatorMobil').style.display = 'none';
        document.getElementById('indicatorMotor').style.display = 'none';
        document.getElementById('optionMobil').classList.remove('selected');
        document.getElementById('optionMotor').classList.remove('selected');
        
        if (this.surfacePlaceholder) this.surfacePlaceholder.style.display = 'flex';
        document.getElementById('surfaceBackground').style.opacity = '0';
        
        this.resultText.innerHTML = 'Seret permukaan (Tanah/Aspal) dan kendaraan (Mobil/Motor) ke area simulasi, lalu klik kendaraan untuk menjalankannya!';
    },

    // Helper: Create Result UI
    createResultUI: function(title, highlight, content) {
        return '<div class="result-item">' +
            '<strong>' + title + ':</strong><br>' +
            '<span class="highlight">' + highlight + '</span><br>' +
            content +
            '</div>';
    },

    mulaiStopwatch: function() {
        const self = this;
        this.hentikanStopwatch();
        this.timerInterval = setInterval(function() {
            if (!self.isRunning) return;
            self.elapsedMs = performance.now() - self.startTime;
            self.resultText.innerHTML = self.createResultUI(
                '⏱️ Stopwatch Berjalan',
                (self.kendaraan === 'mobil' ? '🚗 Mobil' : '🏍️ Motor') + ' di ' + (self.permukaan === 'tanah' ? '🌾 Tanah' : '🛣️ Aspal'),
                'Waktu saat ini: <span class="highlight">' + self.formatDetik(self.elapsedMs) + ' detik</span><br>' +
                'Kendaraan sedang bergerak menuju garis finish...'
            );
        }, 100);
    },

    hentikanStopwatch: function() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    },

    formatDetik: function(ms) {
        return (ms / 1000).toFixed(2);
    },

    getPerbandinganWaktuHTML: function() {
        if (!this.catatanWaktu.tanah && !this.catatanWaktu.aspal) return '';
        const waktuTanah = this.catatanWaktu.tanah ? this.catatanWaktu.tanah + ' detik' : '-';
        const waktuAspal = this.catatanWaktu.aspal ? this.catatanWaktu.aspal + ' detik' : '-';
        return '<br><br><strong>📊 Catatan Stopwatch:</strong><br>' +
            '• 🌾 Tanah: <span class="highlight">' + waktuTanah + '</span><br>' +
            '• 🛣️ Aspal: <span class="highlight">' + waktuAspal + '</span>';
    }
};