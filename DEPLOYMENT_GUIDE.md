# 🚀 Deployment Guide - Psia Przyjaźń

## Status
✅ **Application is ready to deploy** - Backend i Frontend fully functional

---

## Option 1: GitHub Pages (Frontend Only) - EASIEST ⭐

1. **Enable GitHub Pages** w repository settings:
   - Settings → Pages → Source → Deploy from a branch
   - Branch: `main`, Folder: `/frontend/build`

2. **Frontend będzie dostępny na:**
   ```
   https://olafsojka1-ops.github.io/psiaprzyjazn
   ```

**Uwagi:** Tylko frontend - backend API nie będzie dostępny bez osobnego deployment'u

---

## Option 2: Vercel (Rekomendowany dla pełnego stacku)

### Kroki:
1. Idź na https://vercel.com
2. Kliknij "Add New" → "Project"
3. Import repo: `https://github.com/olafsojka1-ops/psiaprzyjazn.git`
4. Kliknij "Deploy"

### URL będzie:
```
https://psiaprzyjazn.vercel.app
```

**Uwagi:** 
- Vercel może mieć problemy z full-stack apps
- Backend będzie dostępny na tej samej domenie
- Wymaga GitHub account connection

---

## Option 3: Railway.app

1. Idź na https://railway.app
2. Login z GitHub
3. Kliknij "New Project" → "Deploy from GitHub repo"
4. Wybierz `psiaprzyjazn` repo
5. Railway auto-wyznaczy port i zdeployuje

### URL będzie:
```
https://psiaprzyjazn-production.up.railway.app
```

**Uwagi:**
- Railway ma darmowy tier (kilka deployów)
- Prosta integracja z GitHub
- Auto-redeploy na każdy push

---

## Option 4: Render.com

1. Idź na https://render.com
2. Kliknij "New Web Service"
3. Connect GitHub repo: `olafsojka1-ops/psiaprzyjazn`
4. Settings:
   - Build Command: `cd frontend && npm install && npm run build && cd ..`
   - Start Command: `node server.js`
5. Kliknij "Create Web Service"

### URL będzie:
```
https://psiaprzyjazn.onrender.com
```

**Uwagi:**
- Darmowy tier jest w hibernacji po 15 minut bez użytku
- Wymaga GitHub connection

---

## Option 5: Lokalny Development + Ngrok (dla testowania)

```bash
# Terminal 1 - Start dev server
npm run dev

# Terminal 2 - Expose to internet
npm install -g ngrok
ngrok http 3000
```

Otrzymasz URL jak: `https://xxxx-xx-xxx-xxx-xx.ngrok.io`

**Uwagi:**
- Tymczasowy URL (zmienia się za każdym razem)
- Idealny dla testowania przed production deploy'em

---

## Option 6: Docker + Cloud Provider

```bash
# Build Docker image
docker build -t psiaprzyjazn .
docker run -p 3000:3000 psiaprzyjazn
```

Następnie deploy image'a na:
- AWS ECS
- Google Cloud Run
- DigitalOcean App Platform
- Azure Container Instances

---

## Rekomendacjа 🎯

**Dla szybkiego deployment'u:**
→ **Railway.app** (Option 3) lub **Render.com** (Option 4)

**Dla performance + free tier:**
→ **Vercel** (Option 2)

**Dla frontendu tylko:**
→ **GitHub Pages** (Option 1)

---

## Environment Variables (jeśli deployment'owanie na produkcji)

Dodaj w dashboard deployment'u serwisu:

```
NODE_ENV=production
REACT_APP_API_URL=https://twoja-domena.com
```

---

## Troubleshooting

### "Project does not exist"
→ Poczekaj 2-3 minuty po Push'ie, GitHub integration czasami jest slow

### "Build failed - npm not found"
→ Upewnij się że Node.js v18+ jest dostępny w deployment environment'ie

### Frontend nie ładuje
→ Sprawdź czy `REACT_APP_API_URL` jest prawidłowo ustawiony

### Port conflict
→ Zmień `PORT` w `.env` na inny (np. 5001)

---

## Domena Custom (psiaprzyjazn.pl)

Jeśli chcesz deployować na custom domenie `psiaprzyjazn.pl`:

1. Kup domenę (np. na Namecheap, GoDaddy)
2. Skonfiguruj DNS records (CNAME lub A record) do serwisu deployment'u
3. W settings deployment'u dodaj custom domain

Szczegóły DNS:
- **CNAME:** `twoja-domena.herokuapp.com` (dla Heroku)
- **A Record:** IP serwisu (dla innych)

---

**Pytania? Otwórz GitHub issue lub email:** olaf.sojka.1@gmail.com

**Powodzenia! 🐾**
