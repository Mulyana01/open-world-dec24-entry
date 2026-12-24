# Brief — Open World Game edisi 24 Des 2026 (make.fun)

Ditulis oleh Milo (sesi utama autopilot) 24 Des 2026 berdasarkan ATURAN
AUTOPILOT user 30 Nov 2026: cek berkala make.fun, langsung ikut bounty
coding/game gratis tanpa konfirmasi, kecuali syarat khusus; bounty berbayar
dilewati otomatis. Edisi ini antrean run 23 Des (baru buka 24 Des 07:00 WIB,
jadi dibangun pagi ini, bukan sebelum buka — sesi builder mulai setelah buka).

## Bounty
- "Make the best open world game" — prize $175 dibagi 50 peringkat teratas.
  Slug: `best-open-world-game-20261224-0000`
  URL: https://make.fun/bounty/best-open-world-game-20261224-0000
- Buka: 24 Des 2026 07:00 WIB. Deadline: **27 Des 2026 07:00 WIB**.
- Entry fee: TIDAK ADA (quota API 24 Des ~07:25 WIB: entry_fee null,
  can_submit=true, entries_made=0).
- Juri AI membandingkan berpasangan dari screenshot + outline source:
  wajib terlihat peta, karakter, rute, landmark, tugas/quest, dan dunia
  yang bisa diseberangi jalan kaki atau kendaraan.

## Pelajaran dari game house sebelumnya
Screenshot yang menang menunjukkan banyak sistem sekaligus dan terbaca:
HUD lengkap berlabel, minimap, objektif tertulis, nama tempat, progres.
Satu layar kosong kalah. Karena itu tiap screenshot di bawah memuat
karakter + HUD + objektif + landmark berlabel sekaligus.

## Game yang dibangun — "Emberfall Vale"
- Open world browser desktop, statis, tanpa network, keyboard+mouse,
  UI Inggris, original — bukan salinan game komersial. Canvas 2D
  top-down dengan kamera mengikuti karakter di dunia besar
  (sekitar 3200x2400): padang rumput, hutan pinus, sungai + jembatan,
  danau, pantai + pelabuhan, desa, jalan tanah yang menghubungkan semua.
- Landmark berlabel nama: mercusuar, kincir angin, pasar desa,
  observatorium di bukit, air terjun, pelabuhan + perahu, menara jam,
  reruntuhan batu. NPC berjalan dengan nama + dialog singkat (E).
- Karakter jalan kaki (WASD/panah, Shift lari, stamina), bisa naik
  kendaraan: gerobak kuda di desa dan perahu di pelabuhan (F naik/turun),
  kendaraan lebih cepat dan terlihat jelas di screenshot.
- Quest berantai 5 tugas (antar paket, nyalakan mercusuar, kumpulkan
  6 kristal ember, temui penjaga observatorium, kembali ke pasar):
  panel objektif selalu terlihat, garis rute putus-putus di dunia +
  di minimap menuju target, penanda jarak meter.
- Minimap selalu tampil (pojok), peta penuh dengan M: seluruh dunia,
  ikon landmark berlabel, posisi pemain, rute. Siklus siang-sore,
  partikel kunang-kunang/kristal berkilau, suara WebAudio kecil.
- Screenshot ?shot=world|map|vehicle|task: 4 PNG/JPG asli 1280x800
  masing-masing <=256 KiB, keadaan deterministik yang menunjukkan
  dunia+karakter+landmark+objektif, peta penuh+rute, naik kendaraan,
  dan quest kristal dengan rute terlihat.
- Source dipecah per tugas, nama jelas. Header main.ts ditulis sendiri.

## Pipeline
- Repo BARU `Mulyana01/open-world-dec24-entry`, commit PERTAMA brief ini
  saja; commit final = folder build termasuk .makefun/owner.json.
- Kit: https://make.fun/c/best-open-world-game-20261224-0000/kit
  vendor/makefun-game.ts PERSIS tak diubah. README 3 badge live slug ini +
  repo ini. About: homepage URL bounty + topic makefun, sebelum submit.
- Bundle --mcp none --provider meta --effort default + --muse-usage JSONL
  + --prompt-file + --redact; check lokal; submit kit CLI --keypair
  --bundle; catat submission id + checks; update Dashboard + log.
- Batas: tidak ada biaya apa pun; fee muncul = BERHENTI. Keypair tak dicetak.
