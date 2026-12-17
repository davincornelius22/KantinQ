# P13 — Project Review: Bug Findings, Fixes & Small Features

**Project:** KantinQ (`apps/web`)  
**Date:** 2026-12-09  

---

## 1. Finding Bugs (Temuan Bug)

| ID | Lokasi File | Deskripsi Bug | Dampak |
|---|---|---|---|
| **BUG-01** | `apps/web/src/hooks/useLocalStorage.ts` | `useState` hanya membaca `localStorage` saat mount pertama. Ketika `key` berubah (mis. pindah `canteenId`), `useEffect` langsung menimpa key baru dengan state dari key lama. | Keranjang kantin A bisa menimpa keranjang kantin B saat `canteenId` berubah tanpa remount. |
| **BUG-02** | `apps/web/src/pages/OrderConfirmationPage.tsx` | State lokal `order` hanya diinisialisasi dari prop `initialOrder` saat mount. Jika prop `order` berubah saat komponen masih ter-mount, tampilan masih menampilkan pesanan lama. | Detail pesanan yang dibuka dari riwayat berpotensi menampilkan nomor antrean lama. |
| **BUG-03** | `MenuList.tsx`, `SellerDashboardPage.tsx`, `OrderConfirmationPage.tsx`, `CustomerOrderingPage.tsx` | Duplikasi fungsi `formatRupiah` dan `formatTime` di beberapa halaman/komponen alih-alih memakai `utils/validation.ts`; tombol `-` dan hapus pada keranjang di `CustomerOrderingPage` belum memiliki `aria-label`. | Inkonsistensi pemeliharaan formatter dan kurangnya aksesibilitas screen-reader/testing. |
| **BUG-04** | `apps/web/src/pages/MyOrdersPage.tsx` | `setTimeout` pada `handleSyncStatuses` tidak dibersihkan saat unmount komponen. | Potensi memory leak / warning update state setelah unmount. |

---

## 2. Fixing Bugs (Perbaikan)

- **BUG-01 Fixed:** Menambahkan `prevKeyRef` di `apps/web/src/hooks/useLocalStorage.ts` untuk mendeteksi perubahan `key`, membaca ulang data dari `localStorage` untuk `key` baru, dan mencegah penimpaan data lintas key.
- **BUG-02 Fixed:** Menambahkan `useEffect` sinkronisasi `[initialOrder]` di `apps/web/src/pages/OrderConfirmationPage.tsx` agar `order`, `hasNotifiedReady`, dan `lastRefreshed` selalu sinkron dengan prop terbaru.
- **BUG-03 Fixed:** Menghapus duplikasi `formatRupiah` & `formatTime` di `MenuList.tsx`, `SellerDashboardPage.tsx`, dan `OrderConfirmationPage.tsx` lalu mengimpor dari `../utils/validation`. Menambahkan `aria-label` pada tombol kurang & hapus item keranjang di `CustomerOrderingPage.tsx`.
- **BUG-04 Fixed:** Menyimpan timer ID di `feedbackTimerRef` dan membersihkan `clearTimeout` pada cleanup `useEffect` di `MyOrdersPage.tsx`.

---

## 3. Small Features Added (Penambahan Fitur Kecil)

1. **Filter Status Riwayat Pesanan (`MyOrdersPage.tsx`):**
   - Menambahkan tombol filter **Semua**, **Aktif** (`WAITING`, `PROCESSING`, `READY`), dan **Selesai** (`COMPLETED`, `CANCELLED`) lengkap dengan jumlah item per kategori.
2. **Pencarian & Ringkasan Ketersediaan Menu Penjual (`MenuManagementPage.tsx`):**
   - Menambahkan bar ringkasan **Total**, **Tersedia**, dan **Habis** serta kolom pencarian real-time berdasarkan nama atau deskripsi menu.
