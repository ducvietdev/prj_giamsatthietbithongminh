# Giam sat thiet bi di dong (Phone Usage Monitoring)

He thong gom 3 phan:

- **`backend/`** — API NestJS + MySQL. Quan ly nguoi dung giam sat (owners), thiet bi, khung gio cho phep (schedules), du lieu su dung (usage sessions), va tu dong phat hien vi pham khi thiet bi duoc su dung ngoai khung gio cho phep.
- **`admin-web/`** — Trang quan tri (React + TypeScript). Dang nhap, xem tong quan, quan ly thiet bi/nguoi dung, cau hinh khung gio, xem danh sach vi pham (thiet bi nao, cua ai, luc nao, bao lau).
- **`mobile-app/`** — Ung dung Android (React Native + TypeScript, native module Kotlin). Cai tren dien thoai can giam sat, doc du lieu su dung tu Android `UsageStatsManager` va gui ve backend theo dinh ky, ke ca khi chay nen.

## Kien truc & luong hoat dong

1. Admin tao **Owner** (nguoi dung duoc giam sat) va **Device** (thiet bi) tren trang admin-web. Khi tao thiet bi, he thong sinh ra `deviceUid` + `apiKey` — hien thi **mot lan duy nhat**, admin nhap 2 gia tri nay vao app tren dien thoai.
2. Admin cau hinh **Schedule** (khung gio duoc phep su dung) cho tung thiet bi — theo ngay trong tuan hoac ap dung moi ngay.
   - Neu thiet bi **chua co schedule nao** → khong bi gioi han (chua giam sat).
   - Neu **da co it nhat 1 schedule** → moi khung gio khong nam trong danh sach cho phep deu bi tinh la vi pham.
3. App tren dien thoai (Android) chay mot **foreground service** doc `UsageStatsManager` moi 5 phut, dung lai cac phien su dung theo tung ung dung, va POST ve `backend` tai `/device/usage-sessions`.
4. Backend so sanh tung phien su dung voi schedule cua thiet bi (theo timezone cua thiet bi) va tu dong tao ban ghi **Violation** cho phan thoi gian nam ngoai khung gio cho phep.
5. Admin-web hien thi danh sach vi pham voi bo loc theo thiet bi / nguoi dung / khoang thoi gian, cung voi dashboard tong quan.

## Chay thu toan bo he thong (local)

### 1. MySQL

```bash
# Vi du dung MySQL/MariaDB co san, tao database:
mysql -u root -p -e "CREATE DATABASE phone_monitor;"
```

### 2. Backend

```bash
cd backend
cp .env.example .env   # chinh lai DB_*, JWT_SECRET, ADMIN_EMAIL/PASSWORD neu can
npm install
npm run start:dev
```

Backend chay tai `http://localhost:3000`. Lan dau khoi dong se tu tao tai khoan admin mac dinh tu `ADMIN_EMAIL` / `ADMIN_PASSWORD` trong `.env` (mac dinh `admin@example.com` / `Admin@12345`) — **doi mat khau ngay sau khi dang nhap lan dau**.

### 3. Admin web

```bash
cd admin-web
cp .env.example .env   # VITE_API_BASE_URL tro ve backend
npm install
npm run dev
```

Mo `http://localhost:5173`, dang nhap bang tai khoan admin o buoc 2.

### 4. Mobile app (Android)

App can Android SDK / may ao (hoac dien thoai that) de chay — moi truong phat trien nay khong cai san Android SDK/emulator nen chi thuc hien duoc phan JS/TS (da kiem tra `tsc`, `eslint`, Metro bundle deu qua). De chay tren may that:

```bash
cd mobile-app
npm install
npx react-native run-android   # can Android Studio / SDK + thiet bi hoac emulator
```

Trong app:

1. Nhap **dia chi backend** (vi du `http://192.168.1.10:3000` — dung IP LAN thuc te cua may chay backend, khong dung `localhost` tren thiet bi that; tren Android emulator dung `http://10.0.2.2:3000`), **Device UID** va **API Key** lay tu trang admin-web khi tao thiet bi.
2. Cap quyen **"Truy cap du lieu su dung" (Usage Access)** khi duoc yeu cau — day la quyen dac biet cua Android, phai cap thu cong trong Settings, app se dan truc tiep den man hinh cai dat.
3. Bat cong tac **"Bat giam sat"** — mot foreground service se chay nen, moi 5 phut dong bo du lieu su dung va gui heartbeat ve backend.

## Gioi han hien tai / huong mo rong

- Schedule danh gia dua tren timezone luu tren tung Device (mac dinh `Asia/Ho_Chi_Minh`), khong xu ly DST (Viet Nam khong co DST nen khong anh huong).
- iOS **chua ho tro** giam sat chi tiet do gioi han chinh sach cua Apple (khong cho app thuong truy cap usage data cua app khac). Neu can iOS, phai dung Screen Time API / MDM rieng.
- Backend dang dung `synchronize: true` cua TypeORM cho nhanh trong giai doan MVP — truoc khi dua len production nen chuyen sang TypeORM migrations.
- Chua co co che xoay vong JWT refresh token; token het han theo `JWT_EXPIRES_IN` (mac dinh 1 ngay).
