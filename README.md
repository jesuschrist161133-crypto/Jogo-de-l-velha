# Jogo da Velha — Edição Neon (Projeto Completo para App)

Esta pasta contém o código-fonte modularizado e pronto para ser transformado em aplicativo **PWA (Android/iOS/Desktop)** ou empacotado nativamente com **Capacitor / Cordova / Electron**.

## Estrutura de Arquivos

```text
jogo-da-velha-app/
├── index.html             # Estrutura principal e metadados mobile/PWA
├── manifest.json          # Manifesto de instalação do aplicativo
├── sw.js                  # Service Worker para funcionamento 100% offline
├── capacitor.config.json  # Configuração pronta para gerar APK/IPA com Capacitor
├── package.json           # Scripts auxiliares de build e servidor local
├── README.md              # Instruções de empacotamento
├── css/
│   └── style.css          # Estilos responsivos e tema Neon
├── js/
│   └── app.js             # Lógica do jogo, IA Minimax, placar persistente e PWA
└── icons/
    ├── icon.svg           # Ícone vetorial
    ├── icon-192.png       # Ícone padrão Android/PWA (192x192)
    └── icon-512.png       # Ícone Splash Screen (512x512)
```

## Como transformar em App

### Opção 1: Instalar direto no celular (PWA - Sem precisar compilar)
1. Hospede esta pasta gratuitamente (ex.: **GitHub Pages**, **Vercel** ou **Netlify**).
2. Abra o link no navegador do celular (Chrome no Android ou Safari no iPhone).
3. Toque em **"Instalar App"** (ou *"Adicionar à Tela de Início"*). Ele funcionará em tela cheia e sem internet.

### Opção 2: Gerar APK / App Android & iOS com Capacitor
No terminal, dentro desta pasta:
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync
npx cap open android
```
Depois, basta clicar em **Build > Build APK** no Android Studio.
