# Deploy — NovaTech API

## Requisitos

- **Node.js** 18+ (`node -v`)
- **npm** 9+ (`npm -v`)
- **nginx** (`nginx -v`)
- **PM2** (`npm install -g pm2`)
- **Certbot** (para SSL)

## 1. Setup rápido

```bash
# Clonar / copiar o projeto para o servidor
cd /opt/novatech-api
cd server
npm install
node server.js  # Testar se arranca (Ctrl+C para parar)
```

## 2. PM2 — Process Manager

```bash
cd /opt/novatech-api/server
pm2 start server.js --name novatech-api
pm2 save
pm2 startup  # Seguir instruções para arranque automático
```

Comandos úteis:

```bash
pm2 status
pm2 logs novatech-api
pm2 restart novatech-api
pm2 stop novatech-api
```

## 3. Nginx — Reverse Proxy

Criar ficheiro de configuração:

```bash
sudo nano /etc/nginx/sites-available/novatech-api
```

Conteúdo:

```nginx
server {
    listen 80;
    server_name api.dionamite.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Ativar e testar:

```bash
sudo ln -s /etc/nginx/sites-available/novatech-api /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 4. SSL — HTTPS com Certbot

```bash
sudo certbot --nginx -d api.dionamite.com
```

O Certbot atualiza automaticamente a config nginx para redirecionar HTTP → HTTPS.

Verificar renovação automática:

```bash
sudo certbot renew --dry-run
```

## 5. Verificação

```bash
curl https://api.dionamite.com/health
# Deve retornar: {"status":"ok"}
```

## 6. Atualizações

```bash
cd /opt/novatech-api
git pull  # ou copiar ficheiros atualizados
cd server && npm install
pm2 restart novatech-api
```
