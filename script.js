// --- 1. SINKRONISASI BADGE NAVBAR ---
function updateBadgeKeranjang() {
    const badge = document.getElementById('badge-keranjang');
    if (!badge) return;

    let daftarKeranjang = JSON.parse(localStorage.getItem('daftar_keranjang')) || [];
    if (daftarKeranjang.length > 0) {
        badge.innerText = daftarKeranjang.length;
        badge.classList.remove('hidden');
    } else {
        badge.classList.add('hidden');
    }
}

// --- 2. FITUR SEARCH KATALOG ---
function toggleSearch() {
    const searchBar = document.getElementById('search-bar');
    const inputSearch = document.getElementById('input-search');
    
    if (!searchBar) return;
    searchBar.classList.toggle('hidden');
    if (!searchBar.classList.contains('hidden')) {
        inputSearch.focus();
    } else {
        inputSearch.value = '';
        cariProduk();
    }
}

function cariProduk() {
    const input = document.getElementById('input-search');
    if (!input) return;
    
    const keyword = input.value.toLowerCase();
    const cards = document.querySelectorAll('.card-produk');
    let adaProduk = false;

    cards.forEach(card => {
        const nama = card.querySelector('.nama-produk').innerText.toLowerCase();
        const deskripsi = card.querySelector('.deskripsi-produk').innerText.toLowerCase();

        if (nama.includes(keyword) || deskripsi.includes(keyword)) {
            card.classList.remove('hidden');
            adaProduk = true;
        } else {
            card.classList.add('hidden');
        }
    });

    const notFound = document.getElementById('not-found');
    if (notFound) {
        if (adaProduk) {
            notFound.classList.add('hidden');
        } else {
            notFound.classList.remove('hidden');
        }
    }
}

// --- 3. FITUR UBAH JUMLAH DI KATALOG ---
function ubahJumlah(inputId, delta, hargaPerLembar, totalId) {
    const input = document.getElementById(inputId);
    if (!input) return;

    let val = parseInt(input.value) || 1;
    val = Math.max(1, val + delta);
    input.value = val;
    hitungTotal(inputId, hargaPerLembar, totalId);
}

function hitungTotal(inputId, hargaPerLembar, totalId) {
    const input = document.getElementById(inputId);
    if (!input) return;

    let val = parseInt(input.value) || 1;
    const total = val * hargaPerLembar;
    const totalEl = document.getElementById(totalId);
    if (totalEl) {
        totalEl.innerText = "Rp " + total.toLocaleString('id-ID');
    }
}

// --- 4. FUNGSI TAMBAH KE KERANJANG DARI KATALOG ---
function tambahKeKeranjang(namaProduk, hargaPerLembar, inputId, gambarProduk) {
    const inputElement = document.getElementById(inputId);
    const jumlah = inputElement ? (parseInt(inputElement.value) || 1) : 10;
    
    let daftarKeranjang = JSON.parse(localStorage.getItem('daftar_keranjang')) || [];
    const indeksAda = daftarKeranjang.findIndex(item => item.nama === namaProduk);

    if (indeksAda !== -1) {
        daftarKeranjang[indeksAda].jumlah += jumlah;
    } else {
        daftarKeranjang.push({
            nama: namaProduk,
            harga: hargaPerLembar,
            jumlah: jumlah,
            gambar: gambarProduk
        });
    }

    localStorage.setItem('daftar_keranjang', JSON.stringify(daftarKeranjang));
    updateBadgeKeranjang();
}

// --- 5. RENDER DAFTAR KERANJANG (UNTUK KERANJANG.HTML) ---
function tampilkanKeranjang() {
    const container = document.getElementById('container-keranjang');
    const kosongState = document.getElementById('keranjang-kosong');
    const footer = document.getElementById('footer-keranjang');
    if (!container) return;

    let daftarKeranjang = JSON.parse(localStorage.getItem('daftar_keranjang')) || [];
    updateBadgeKeranjang();

    if (daftarKeranjang.length === 0) {
        container.innerHTML = '';
        if (kosongState) kosongState.classList.remove('hidden');
        if (footer) footer.classList.add('hidden');
        return;
    }

    if (kosongState) kosongState.classList.add('hidden');
    if (footer) footer.classList.remove('hidden');

    let html = '';
    let grandTotal = 0;

    daftarKeranjang.forEach((item, index) => {
        const totalItem = item.harga * item.jumlah;
        grandTotal += totalItem;

        html += `
        <div class="py-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-gray-100 last:border-none">
            <div class="flex items-center gap-4 w-full sm:w-auto">
                <img src="${item.gambar}" onerror="this.onerror=null; this.src='https://via.placeholder.com/100?text=Undangan';" class="w-20 h-20 object-contain rounded-lg border border-cocoa p-1">
                <div>
                    <h4 class="font-bold text-sm text-dark">${item.nama}</h4>
                    <p class="text-xs text-gray-500">Rp ${item.harga.toLocaleString('id-ID')} / lembar</p>
                    <div class="flex items-center gap-2 mt-2">
                        <button onclick="ubahJumlahItemKeranjang(${index}, -1)" class="bg-gray-200 hover:bg-gray-300 w-5 h-5 rounded text-black font-bold text-xs flex items-center justify-center">-</button>
                        <span class="text-xs font-bold w-8 text-center">${item.jumlah}</span>
                        <button onclick="ubahJumlahItemKeranjang(${index}, 1)" class="bg-gray-200 hover:bg-gray-300 w-5 h-5 rounded text-black font-bold text-xs flex items-center justify-center">+</button>
                        <span class="text-[10px] text-gray-500">lembar</span>
                    </div>
                </div>
            </div>
            <div class="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto">
                <p class="font-bold text-dark text-sm">Rp ${totalItem.toLocaleString('id-ID')}</p>
                <button onclick="hapusItemKeranjang(${index})" class="text-red-600 hover:text-red-800 text-xs font-semibold flex items-center gap-1 mt-1">
                    <i class="fa-solid fa-trash-can"></i> Hapus
                </button>
            </div>
        </div>`;
    });

    container.innerHTML = html;
    const subtotalEl = document.getElementById('subtotal-harga');
    if (subtotalEl) subtotalEl.innerText = "Rp " + grandTotal.toLocaleString('id-ID');
}

function ubahJumlahItemKeranjang(index, delta) {
    let daftarKeranjang = JSON.parse(localStorage.getItem('daftar_keranjang')) || [];
    if (daftarKeranjang[index]) {
        daftarKeranjang[index].jumlah += delta;
        if (daftarKeranjang[index].jumlah <= 0) {
            daftarKeranjang.splice(index, 1);
        }
        localStorage.setItem('daftar_keranjang', JSON.stringify(daftarKeranjang));
        tampilkanKeranjang();
    }
}

function hapusItemKeranjang(index) {
    let daftarKeranjang = JSON.parse(localStorage.getItem('daftar_keranjang')) || [];
    daftarKeranjang.splice(index, 1);
    localStorage.setItem('daftar_keranjang', JSON.stringify(daftarKeranjang));
    tampilkanKeranjang();
}

// --- 6. PROSES CHECKOUT KE PESANAN SAYA ---
function lanjutCheckout() {
    let daftarKeranjang = JSON.parse(localStorage.getItem('daftar_keranjang')) || [];

    if (daftarKeranjang.length === 0) {
        alert("Keranjang belanja Anda masih kosong!");
        return;
    }

    let daftarPesanan = JSON.parse(localStorage.getItem('daftar_pesanan')) || [];
    const noInvoice = "INV/2026/" + Math.floor(100 + Math.random() * 900);

    const pesananBaru = {
        id: noInvoice,
        noPesanan: noInvoice,
        status: "Menunggu Pembayaran",
        items: daftarKeranjang,
        tanggal: new Date().toLocaleDateString('id-ID')
    };

    daftarPesanan.unshift(pesananBaru);
    localStorage.setItem('daftar_pesanan', JSON.stringify(daftarPesanan));
    localStorage.removeItem('daftar_keranjang');

    window.location.href = "pesanansaya.html";
}

// Helper warna badge status
function getBadgeStatusClass(status) {
    switch (status) {
        case "Menunggu Pembayaran":
            return "bg-amber-100 text-amber-800";
        case "Menunggu Konfirmasi":
            return "bg-blue-100 text-blue-800";
        case "Diproses":
            return "bg-purple-100 text-purple-800";
        case "Siap Diambil":
            return "bg-green-100 text-green-800";
        default:
            return "bg-gray-100 text-gray-800";
    }
}

// --- 7. RENDER HALAMAN PESANAN SAYA + TOMBOL BAYAR ---
function tampilkanPesananSaya(filterStatus = 'Semua') {
    const container = document.getElementById('container-pesanan');
    if (!container) return;

    let daftarPesanan = JSON.parse(localStorage.getItem('daftar_pesanan')) || [];

    if (daftarPesanan.length === 0) {
        container.innerHTML = `
            <div class="bg-white rounded-xl border border-cocoa p-12 text-center shadow-md">
                <i class="fa-solid fa-receipt text-4xl text-gray-400 mb-3"></i>
                <p class="text-sm font-semibold text-gray-600">Belum ada pesanan aktif.</p>
            </div>`;
        return;
    }

    let html = '';
    let adaDataTampil = false;

    daftarPesanan.forEach((pesanan, indexAsli) => {
        const statusPesanan = pesanan.status || "Menunggu Pembayaran";

        if (filterStatus !== 'Semua' && statusPesanan !== filterStatus) {
            return;
        }

        adaDataTampil = true;
        let totalBiaya = 0;
        let listItemsHtml = '';

        const nomorInvoice = pesanan.id || pesanan.noPesanan || ("INV/2026/" + (100 + indexAsli));

        if (pesanan.items && Array.isArray(pesanan.items)) {
            pesanan.items.forEach(item => {
                const subtotal = item.harga * item.jumlah;
                totalBiaya += subtotal;
                listItemsHtml += `
                    <div class="flex items-center gap-4 py-3 border-b border-gray-100 last:border-none">
                        <img src="${item.gambar}" onerror="this.onerror=null; this.src='https://via.placeholder.com/80';" class="w-14 h-14 object-contain rounded border border-cocoa p-1">
                        <div class="flex-1">
                            <h5 class="font-bold text-xs text-dark">${item.nama}</h5>
                            <p class="text-[11px] text-gray-500">${item.jumlah} lembar × Rp ${item.harga.toLocaleString('id-ID')}</p>
                        </div>
                        <span class="text-xs font-bold text-dark">Rp ${subtotal.toLocaleString('id-ID')}</span>
                    </div>`;
            });
        }

        const tombolAksiHtml = statusPesanan === "Menunggu Pembayaran"
            ? `<button onclick="bukaModalBayar('${nomorInvoice}', ${totalBiaya}, ${indexAsli})" class="bg-[#4A3428] hover:bg-[#36251C] text-white text-xs font-bold px-5 py-2.5 rounded-lg transition shadow-md flex items-center justify-center gap-2">
                    <i class="fa-solid fa-qrcode"></i> Lakukan Pembayaran
               </button>`
            : `<span class="text-xs font-semibold text-gray-600 bg-gray-100 px-3 py-2 rounded-lg">
                    Status: ${statusPesanan}
               </span>`;

        html += `
            <div class="bg-white rounded-xl border border-cocoa p-6 shadow-md mb-6">
                <!-- Header Pesanan -->
                <div class="flex justify-between items-center pb-3 border-b border-gray-200 mb-3">
                    <div>
                        <span class="font-bold text-xs text-dark block">${nomorInvoice}</span>
                        <span class="text-[11px] text-gray-400">${pesanan.tanggal || ''}</span>
                    </div>
                    <div class="flex items-center gap-2">
                        <span class="${getBadgeStatusClass(statusPesanan)} text-[10px] font-bold px-2.5 py-1 rounded-full">${statusPesanan}</span>
                        <button onclick="batalkanPesanan(${indexAsli})" class="text-red-500 hover:text-red-700 text-sm p-1 rounded transition" title="Hapus Pesanan">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                </div>
                
                <!-- Daftar Produk -->
                <div>${listItemsHtml}</div>
                
                <!-- Footer Pesanan & Tombol Pembayaran -->
                <div class="flex flex-col sm:flex-row sm:items-center justify-between pt-4 mt-3 border-t border-gray-200 gap-3">
                    <div>
                        <span class="text-xs text-gray-500 block">Total Biaya:</span>
                        <span class="text-base font-bold text-dark">Rp ${totalBiaya.toLocaleString('id-ID')}</span>
                    </div>
                    ${tombolAksiHtml}
                </div>
            </div>`;
    });

    if (!adaDataTampil) {
        container.innerHTML = `
            <div class="bg-white rounded-xl border border-cocoa p-12 text-center shadow-md">
                <i class="fa-solid fa-receipt text-4xl text-gray-400 mb-3"></i>
                <p class="text-sm font-semibold text-gray-600">Tidak ada pesanan dengan status "${filterStatus}".</p>
            </div>`;
    } else {
        container.innerHTML = html;
    }
}

// --- 8. FUNGSI HAPUS PESANAN ---
function batalkanPesanan(indexAsli) {
    let daftarPesanan = JSON.parse(localStorage.getItem('daftar_pesanan')) || [];
    daftarPesanan.splice(indexAsli, 1);
    localStorage.setItem('daftar_pesanan', JSON.stringify(daftarPesanan));
    tampilkanPesananSaya(typeof statusFilterAktif !== 'undefined' ? statusFilterAktif : 'Semua');
}

// --- 9. FUNGSI UNTUK MODAL METODE PEMBAYARAN + TOMBOL "SAYA SUDAH BAYAR" ---
function bukaModalBayar(noInvoice, total, indexPesanan) {
    let modal = document.getElementById('modal-pembayaran');

    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modal-pembayaran';
        modal.className = 'fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50';
        document.body.appendChild(modal);
    }

    const urlQr = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(noInvoice)}`;

    modal.innerHTML = `
        <div class="bg-white rounded-2xl p-6 max-w-sm w-full text-center space-y-4 border border-[#B59A7C] shadow-2xl relative animate-fade-in">
            <button onclick="tutupModalBayar()" class="absolute top-3 right-3 text-gray-400 hover:text-gray-700 text-lg font-bold">
                <i class="fa-solid fa-xmark"></i>
            </button>

            <h3 class="font-bold text-lg text-dark">Pilih Metode Pembayaran</h3>
            <p class="text-xs text-gray-500">Scan QR Code atau gunakan Transfer Bank</p>

            <!-- PILIHAN METODE -->
            <div class="flex justify-center gap-2 text-xs font-semibold">
                <button onclick="gantiMetode('qris')" id="tab-qris" class="px-3 py-1.5 rounded-lg border border-[#4A3428] bg-[#4A3428] text-white">QRIS Barcode</button>
                <button onclick="gantiMetode('transfer')" id="tab-transfer" class="px-3 py-1.5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100">Transfer Bank</button>
            </div>

            <!-- TAMPILAN QR CODE -->
            <div id="konten-qris" class="bg-[#FAF9F7] p-4 rounded-xl border border-gray-200 my-2">
                <img id="modal-qr-img" src="${urlQr}" alt="QR Code Pembayaran" class="w-44 h-44 mx-auto object-contain">
                <p class="text-[10px] text-gray-500 mt-2 font-semibold">Scan QRIS menggunakan GoPay, OVO, Dana, ShopeePay, atau Mobile Banking.</p>
            </div>

            <!-- TAMPILAN TRANSFER BANK -->
            <div id="konten-transfer" class="hidden bg-[#FAF9F7] p-4 rounded-xl border border-gray-200 my-2 text-left space-y-3 text-xs">
                <div>
                    <span class="text-gray-500 block font-semibold">Bank BCA:</span>
                    <span class="font-bold text-dark text-sm">8830-1234-5678</span>
                    <span class="text-[10px] text-gray-500 block">a.n Perc. Windykatili</span>
                </div>
                <hr class="border-gray-200">
                <div>
                    <span class="text-gray-500 block font-semibold">Bank Mandiri:</span>
                    <span class="font-bold text-dark text-sm">1370-0012-3456</span>
                    <span class="text-[10px] text-gray-500 block">a.n Perc. Windykatili</span>
                </div>
            </div>

            <!-- RINCIAN PESANAN -->
            <div class="bg-gray-50 p-3 rounded-lg text-xs space-y-1 text-left border border-gray-100">
                <div class="flex justify-between">
                    <span class="text-gray-500">No. Invoice:</span>
                    <span class="font-bold text-dark">${noInvoice}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-gray-500">Total Biaya:</span>
                    <span class="font-bold text-dark">Rp ${total.toLocaleString('id-ID')}</span>
                </div>
            </div>

            <!-- TOMBOL SAYA SUDAH BAYAR -->
            <button onclick="konfirmasiSudahBayar(${indexPesanan})" class="w-full bg-[#4A3428] hover:bg-[#36251C] text-white py-2.5 rounded-lg text-xs font-bold transition shadow-md">
                <i class="fa-solid fa-check-circle mr-1"></i> Saya Sudah Bayar
            </button>
        </div>
    `;

    modal.classList.remove('hidden');
}

// --- 10. PELANGGAN MENEKAN "SAYA SUDAH BAYAR" -> STATUS JADI "Menunggu Konfirmasi" ---
function konfirmasiSudahBayar(indexPesanan) {
    let daftarPesanan = JSON.parse(localStorage.getItem('daftar_pesanan')) || [];
    if (!daftarPesanan[indexPesanan]) return;

    daftarPesanan[indexPesanan].status = "Menunggu Konfirmasi";
    localStorage.setItem('daftar_pesanan', JSON.stringify(daftarPesanan));

    tutupModalBayar();
    tampilkanPesananSaya(typeof statusFilterAktif !== 'undefined' ? statusFilterAktif : 'Semua');
    alert("Terima kasih! Status pesanan diubah menjadi 'Menunggu Konfirmasi'.");
}

function gantiMetode(jenis) {
    const qrisBox = document.getElementById('konten-qris');
    const transferBox = document.getElementById('konten-transfer');
    const tabQris = document.getElementById('tab-qris');
    const tabTransfer = document.getElementById('tab-transfer');

    if (jenis === 'qris') {
        qrisBox.classList.remove('hidden');
        transferBox.classList.add('hidden');
        
        tabQris.className = "px-3 py-1.5 rounded-lg border border-[#4A3428] bg-[#4A3428] text-white";
        tabTransfer.className = "px-3 py-1.5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100";
    } else {
        qrisBox.classList.add('hidden');
        transferBox.classList.remove('hidden');

        tabTransfer.className = "px-3 py-1.5 rounded-lg border border-[#4A3428] bg-[#4A3428] text-white";
        tabQris.className = "px-3 py-1.5 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100";
    }
}

function tutupModalBayar() {
    const modal = document.getElementById('modal-pembayaran');
    if (modal) {
        modal.classList.add('hidden');
    }
}

// --- 11. SISI ADMIN: UBAH STATUS ("Diproses" / "Siap Diambil") & SIMPAN ---
function tampilkanPesananAdmin() {
    const container = document.getElementById('container-pesanan-admin');
    if (!container) return;

    let daftarPesanan = JSON.parse(localStorage.getItem('daftar_pesanan')) || [];

    if (daftarPesanan.length === 0) {
        container.innerHTML = `<p class="text-sm text-gray-500 text-center py-8">Belum ada pesanan masuk.</p>`;
        return;
    }

    const opsiStatus = ["Menunggu Pembayaran", "Menunggu Konfirmasi", "Diproses", "Siap Diambil"];

    container.innerHTML = daftarPesanan.map((pesanan, indexAsli) => {
        const statusAktif = pesanan.status || "Menunggu Pembayaran";
        const nomorInvoice = pesanan.id || pesanan.noPesanan || ("INV/2026/" + (100 + indexAsli));
        const totalBiaya = (pesanan.items || []).reduce((sum, item) => sum + (item.harga * item.jumlah), 0);

        const selectOptions = opsiStatus.map(st =>
            `<option value="${st}" ${st === statusAktif ? 'selected' : ''}>${st}</option>`
        ).join('');

        return `
            <div class="bg-white rounded-xl border border-[#B59A7C] p-5 shadow-sm mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <div class="flex items-center gap-2">
                        <span class="font-bold text-sm text-black">${nomorInvoice}</span>
                        <span class="${getBadgeStatusClass(statusAktif)} text-[10px] font-bold px-2.5 py-0.5 rounded-full">${statusAktif}</span>
                    </div>
                    <p class="text-xs text-gray-500 mt-1">Tanggal: ${pesanan.tanggal || '-'} • Total: <strong class="text-black">Rp ${totalBiaya.toLocaleString('id-ID')}</strong></p>
                </div>

                <div class="flex items-center gap-2">
                    <select id="select-status-${indexAsli}" class="border border-[#B59A7C] rounded-lg px-3 py-2 text-xs font-semibold text-black bg-white">
                        ${selectOptions}
                    </select>
                    <button onclick="simpanStatusAdmin(${indexAsli})" class="bg-[#4A3428] hover:bg-[#36251C] text-white text-xs font-bold px-4 py-2 rounded-lg transition">
                        Simpan
                    </button>
                </div>
            </div>
        `;
    }).join('');
}

function simpanStatusAdmin(indexAsli) {
    let daftarPesanan = JSON.parse(localStorage.getItem('daftar_pesanan')) || [];
    const selectEl = document.getElementById(`select-status-${indexAsli}`);
    if (!daftarPesanan[indexAsli] || !selectEl) return;

    daftarPesanan[indexAsli].status = selectEl.value;
    localStorage.setItem('daftar_pesanan', JSON.stringify(daftarPesanan));

    tampilkanPesananAdmin();
    alert(`Status pesanan berhasil disimpan menjadi "${selectEl.value}".`);
}

// AUTO INITIALIZE SAAT HALAMAN DIBUKA
document.addEventListener('DOMContentLoaded', () => {
    updateBadgeKeranjang();
    tampilkanKeranjang();
    tampilkanPesananSaya(typeof statusFilterAktif !== 'undefined' ? statusFilterAktif : 'Semua');
    tampilkanPesananAdmin();
});
