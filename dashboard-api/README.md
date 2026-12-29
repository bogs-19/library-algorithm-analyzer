# API AlgoLib

Gunakan JDK 21, Node.js 24, dan shell POSIX (Linux, macOS, atau WSL).
Dari direktori utama proyek, jalankan dua terminal.

1. Jalankan `cd frontend && npm run api` untuk memulai API di 127.0.0.1 port 8081.
2. Jalankan `cd frontend && npm ci && npm run dev` untuk memulai dashboard.

Vite meneruskan /api ke port 8081. Untuk hosting hasil build, atur reverse proxy
yang sama. Server ini ditujukan untuk pengembangan lokal. Spring Boot di port
8080 tidak perlu dijalankan.

Skrip mengompilasi empat kelas algoritma langsung dari sumber backend yang
sudah ada ke dashboard-api/out. Mulai ulang API setelah perubahan sumber Java.
Generator menggunakan Java Random dengan seed 42 untuk tahun 1990–2026.

## Pengujian

Dengan API aktif, jalankan `node --test dashboard-api/test.mjs` dari akar proyek.

`POST /api/analyses?limit=10000` menerima batas 1000, 5000, atau 10000.
Respons JSON berisi counts (jumlah buku per tahun mulai 1990) dan rows
(ukuran data dan empat waktu rata-rata dalam milidetik, berurutan untuk
Insertion Sort, Shell Sort, Fibonacci Search, dan Interpolation Search).
Setiap pengurutan diulang tiga kali dan pencarian 50.000 kali per ukuran.
Pengukuran bersifat ilustratif dan dipengaruhi pemanasan JVM serta beban mesin.
Riwayat disimpan di browser pengguna.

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
