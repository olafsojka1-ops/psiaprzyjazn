# 🚀 Deployment na Railway.app

## Kroki deploymentu:

### 1. Przygotowanie
```bash
# Upewnij się że masz git repo
git status

# Push do GitHub (Railway musi dostać kod z GitHub)
git remote add origin https://github.com/YOUR_GITHUB/psia-przyjazn.git
git push -u origin main
```

### 2. Railway Setup
1. Wejdź na https://railway.app
2. Zaloguj się (możesz użyć GitHub)
3. Kliknij "New Project"
4. Wybierz "Deploy from GitHub repo"
5. Wybierz `psia-przyjazn` repo

### 3. Konfiguracja zmiennych
Railway auto-wyzna port, ale dodaj:

**Environment Variables (w Railway dashboard):**
```
NODE_ENV=production
REACT_APP_API_URL=https://your-railway-app.up.railway.app
```

### 4. Deploy!
Railway automatycznie wdroży gdy wypchniesz zmiany do GitHub

### 5. Domena custom
1. W Railway → Settings
2. Dodaj domain `psiaprzyjazn.pl`
3. Skonfiguruj DNS u registrara

---

## Monitoring
- Railway dashboard: https://railway.app/dashboard
- Logi: `railway logs -f`

---

## To-Do przed Production:
- [ ] Integracja Przelewy24
- [ ] SSL certificate (Railway robi auto)
- [ ] Database (MongoDB/PostgreSQL)
- [ ] Error monitoring (Sentry)
- [ ] Email notifications (SendGrid)

---

Powodzenia! 🐾
