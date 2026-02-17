# Counting Up Timer (Vue 3 + Vite)

Website SPA satu halaman yang menampilkan counting-up timer sejak 25 Februari 2025 (WIB), dengan sinkronisasi waktu agar lebih akurat.

## Menjalankan

```bash
npm.cmd install
npm.cmd run dev
```

## Akurasi waktu

- API kalender Indonesia: `libur.deno.dev`
- Waktu disinkronkan dari response header `Date` bila tersedia; jika tidak, fallback ke waktu perangkat lalu dikoreksi agar tanggalnya sesuai WIB
