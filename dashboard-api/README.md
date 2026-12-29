# API AlgoLib

Gunakan JDK 21, Node.js 24, dan shell POSIX (Linux, macOS, atau WSL).
Dari direktori utama proyek, jalankan dua terminal.

1. Jalankan `cd frontend && npm run api` untuk memulai API di 127.0.0.1 port 8091.
2. Jalankan `cd frontend && npm ci && npm run dev` untuk memulai dashboard.

Vite meneruskan /api ke port 8091. Untuk hosting hasil build, atur reverse proxy
yang sama. Server ini ditujukan untuk pengembangan lokal. Spring Boot di port
8080 tidak perlu dijalankan.

Skrip mengompilasi empat kelas algoritma langsung dari sumber backend yang
sudah ada ke dashboard-api/out. Mulai ulang API setelah perubahan sumber Java.
Generator menggunakan Java Random dengan seed 42 untuk tahun 1990–2026.

## Pengujian

Dari akar proyek, jalankan `node --test dashboard-api/test.mjs` ketika API aktif.
Setelah kompilasi API, uji kesesuaian penghitung dengan implementasi asli menggunakan
`javac -cp dashboard-api/out -d dashboard-api/out dashboard-api/ComparisonCounterTest.java`
lalu `java -cp dashboard-api/out ComparisonCounterTest`.

| Permintaan POST | Perintah tanpa server | Hasil |
| --- | --- | --- |
| `/api/analyses?limit=10000` | `sh dashboard-api/run.sh 10000` | Seluruh 56 skenario |
| `/api/analyses?limit=100&target=2004` | `sh dashboard-api/run.sh 100 2004` | Indeks dan pengukuran kedua pencarian |

Batas 100, 1000, 5000 atau 10000 mencakup seluruh ukuran sampai batas tersebut.
Pencarian manual menggunakan satu ukuran dan menerima tahun 0–9999.
Indeks dimulai dari nol. Nilai -1 berarti tidak ditemukan, sedangkan duplikasi
memungkinkan dua indeks valid untuk tahun yang sama.

Setiap ukuran memakai awalan yang sama dari array Java. Pengurutan menguji
data acak, menaik dan menurun. Target pencarian pada data terurut berasal dari
indeks 0, n/2, n−1 dan tahun 2027 untuk kasus tidak ditemukan.
Setelah satu pemanasan, setiap algoritma diukur lima kali dengan System.nanoTime().
Penyalinan input, pengecekan hasil dan penghitungan perbandingan dilakukan
di luar interval ukur. Gunakan mesin yang sama saat membandingkan pengukuran.

ComparisonCounter menjalankan ulang alur algoritma untuk satu eksekusi deterministik.
Setiap uji nilai terhadap elemen lain saat mengurutkan dihitung, termasuk saat
hasilnya salah. Pada pencarian, setiap evaluasi terhadap target dihitung terpisah,
termasuk pemeriksaan batas nilai pada Interpolation Search. Pemeriksaan indeks
dan aritmetika tidak dihitung. Hasil eksekusi asli diverifikasi terhadap replay.

Respons JSON berisi `datasets` (distribusi dan cuplikan 20 nilai per kondisi),
`runs` dan `rows` (skenario, target, indeks, rata-rata ns, lima sampel ns dan
jumlah perbandingan). Dashboard menyimpan hingga 20 eksperimen di browser.
Pengujian penuh berjalan saat pertama dibuka tanpa riwayat. CSV menyertakan
seluruh skenario dari pengujian aktif, terlepas dari filter tabel.

## Publikasi Vercel

Dari akar repositori, gunakan Linux dengan JDK 21, curl, sha256sum dan Node.js 24.
Jalankan `npm ci --prefix frontend` setelah checkout atau perubahan dependensi.
Setelah login Vercel atau mengatur VERCEL_TOKEN secara aman, jalankan
`sh deploy/publish.sh`. Tambahkan `--scope nama-tim` untuk memilih tim.
Pertahankan deploy/.vercel di mesin deployment agar publikasi berikutnya
menggunakan proyek yang sama. Pastikan domain produksi dapat diakses tanpa
login dan uji dengan `ANALYSIS_URL=https://DOMAIN/api/analyses node --test dashboard-api/test.mjs`.

Skrip menyiapkan frontend statis di deploy/public dan kelas Java di deploy/runtime.
Vercel Function Node.js memulai proses Java dengan Temurin 21 Linux x64
yang diverifikasi saat persiapan. Waktu memulai JVM menambah latensi permintaan
tetapi tidak masuk waktu algoritma. API publik dapat memakai kuota komputasi
Vercel. Pantau pemakaian dan atur batas sesuai paket akun.
