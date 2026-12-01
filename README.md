# Movies API Testing dengan Postman

Praktikum **W12S2 – API Testing**, mata kuliah Pengujian dan Penjaminan Mutu Perangkat Lunak, Institut Teknologi Del.

Repositori ini berisi Postman Collection untuk menguji API CRUD data movie, mock server lokal sebagai pengganti endpoint Beeceptor, dan pipeline CI/CD GitHub Actions yang menjalankan pengujian secara otomatis.

| | |
|---|---|
| Nama | `Immanuel Parasian Lumbantobing` |
| NIM | `11S24035` |
| API yang diuji | `https://ca886c54eabe2dc8aced.free.beeceptor.com/api/movies` |

## Struktur repositori

```
postman-movies-api-testing/
├── postman/
│   ├── Movies_API.postman_collection.json   # collection: request + test script
│   ├── Beeceptor.postman_environment.json   # environment API online (Beeceptor)
│   └── Local_Mock.postman_environment.json  # environment mock server lokal
├── mock-server/
│   └── server.js                            # mock Movies API (Node.js, tanpa dependency)
├── scripts/
│   └── set-nim.js                           # ganti "NIM" pada nama collection
├── .github/workflows/
│   ├── api-test.yml                         # CI: Newman (tanpa API key)
│   └── postman-cli.yml                      # CI: Postman CLI (butuh secret POSTMAN_API_KEY)
└── package.json
```

## Skenario pengujian

| No | Request | Method & Endpoint | Yang divalidasi |
|---|---|---|---|
| 1 | Create Movie | `POST /movies` | status 200; response berisi title, director, genre, releaseYear, rating, id; nilai sama dengan request; `id` disimpan ke `movie_id` |
| 2 | Get All Movies | `GET /movies` | status 200; response berupa array; movie baru ada di dalam array |
| 3 | Get Movie by Id | `GET /movies/:id` | status 200; key lengkap; data benar (Inception); **JSON Schema** |
| 4 | Update Movie by Id | `PUT /movies/:id` | status 200; response berisi data yang diperbarui |
| 5 | Get Movie by Id (Verifikasi Update) | `GET /movies/:id` | status 200; data Inception II tersimpan; JSON Schema |
| 6 | Delete Movie by Id | `DELETE /movies/:id` | status 200; `success: true` |
| 7 | Get Movie by Id (Verifikasi Delete) | `GET /movies/:id` | status 404 |
| 8 | Get Movie by Random Id | `GET /movies/{{random_id}}` | status 404 untuk id acak (`{{$randomUUID}}`) |

Di level collection ada test global untuk semua request: response time di bawah 5000 ms dan `Content-Type` JSON untuk response sukses.

## Cara menjalankan

### A. Di aplikasi Postman

1. **Import** → pilih ketiga file di folder `postman/`.
2. Pilih environment **Beeceptor (Online)** di pojok kanan atas.
3. Klik kanan collection → **Run collection** → **Run**. Jalankan berurutan dari atas, karena `Create Movie` menyimpan `movie_id` yang dipakai request lain.

### B. Lewat command line (Newman)

Butuh Node.js 18 atau lebih baru.

```bash
npm install

# uji ke API online Beeceptor
npm run test:beeceptor

# uji ke mock server lokal (buka 2 terminal)
npm run mock          # terminal 1
npm run test:local    # terminal 2
```

Laporan HTML dan JUnit tersimpan di folder `reports/`.

### C. CI/CD GitHub Actions

- `api-test.yml` berjalan otomatis pada setiap push ke `main`, setiap hari pukul 06.00 WIB, dan bisa dijalankan manual dari tab **Actions**. Laporan Newman dapat diunduh dari bagian **Artifacts** di halaman run.
- `postman-cli.yml` mengikuti langkah modul dan memakai Postman CLI. Tambahkan secret `POSTMAN_API_KEY` di **Settings → Secrets and variables → Actions** sebelum menjalankannya.

## Catatan

Endpoint Beeceptor gratis dipakai bersama banyak orang dan punya batas request harian. Kalau muncul HTTP `429 Too Many Requests`, jalankan pengujian ke mock server lokal (`npm run test:local`) atau coba lagi keesokan harinya.
