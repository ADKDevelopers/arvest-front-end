# ArvestCart Admin & Supervisor — Complete Commands & Device Guide

**Project Path:** `/Users/deepak/ArvestCart`

---

## 1. First-Time Setup & Environment Check
```bash
cd /Users/deepak/ArvestCart
node -v && npm -v
npm install
```

---

## 2. Run Locally on Mac
```bash
cd /Users/deepak/ArvestCart
npm run dev
```
- Open in browser: `http://localhost:5173`

---

## 3. Run on Tablet, iPad, or Mobile (Same Wi-Fi)
```bash
cd /Users/deepak/ArvestCart
npm run dev -- --host
```
Find your Mac's local Wi-Fi IP address (if needed):
```bash
ipconfig getifaddr en0
# Fallback if en0 is empty:
ipconfig getifaddr en1
```
- Open in Tablet/Mobile browser (Safari or Chrome): `http://<YOUR_MAC_IP>:5173` (e.g. `http://192.168.1.15:5173`)
- Run on a custom port if `5173` is busy:
```bash
npm run dev -- --host --port 3000
```

---

## 4. Production TypeScript Check, Build & Preview
```bash
cd /Users/deepak/ArvestCart
npm run build
```
Preview the production build locally:
```bash
npm run preview
```
Preview the production build on Tablet / Mobile:
```bash
npm run preview -- --host
```

---

## 5. Demo Login Credentials
- **Admin:** `admin@arvestcart.in` / `arvest123` (or click **Demo Admin**)
- **Supervisor:** `supervisor@arvestcart.in` / `arvest123` (or click **Demo Supervisor**)

---

## 6. Troubleshooting Commands
Check if port `5173` is already in use:
```bash
lsof -i :5173
```
Stop a stuck process on port `5173`:
```bash
kill -9 $(lsof -t -i:5173)
```
Clear Vite dependency cache if modules fail to reload:
```bash
cd /Users/deepak/ArvestCart
rm -rf node_modules/.vite
npm run dev
```
macOS `EPERM: operation not permitted, uv_cwd`:
- Keep the project outside TCC-protected folders (`~/Downloads`, `~/Desktop`, `~/Documents`), e.g. `/Users/deepak/ArvestCart`, or grant Terminal access under **System Settings → Privacy & Security → Files and Folders**.

Tablet cannot reach `http://<MAC_IP>:5173`:
1. Ensure Mac and Tablet are on the **same Wi-Fi** (avoid guest Wi-Fi with client isolation).
2. Check **System Settings → Network → Firewall** and allow incoming connections for `node`.
