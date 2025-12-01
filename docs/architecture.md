New-Item -Path docs/architecture.md -ItemType File

Arquitetura do MediaCenter
Visão Geral
MediaCenter é um sistema completo de gerenciamento e streaming de mídia com arquitetura em camadas:
┌─────────────────────────────────────────────────┐
│          Clientes (Web, Xbox, DLNA)             │
└────────────────┬────────────────────────────────┘
                 │
        ┌────────▼─────────┐
        │   Frontend UI    │
        │ (React + Tailwind)
        └────────┬─────────┘
                 │ REST/HLS
        ┌────────▼──────────────┐
        │  FastAPI Server       │
        │ (Python)              │
        │ ├─ Scanner            │
        │ ├─ Metadata           │
        │ ├─ Transcoder         │
        │ └─ API Endpoints      │
        └────────┬──────────────┘
                 │
        ┌────────▼──────────────┐
        │  Media Database       │
        │ (SQLite/PostgreSQL)   │
        └──────────────────────┘
                 │
        ┌────────▼──────────────┐
        │  Storage              │
        │ (NAS/SMB/NFS/Local)   │
        └──────────────────────┘

        ┌──────────────────────┐
        │   C++ Core (libVLC)   │
        │ ├─ Player             │
        │ ├─ DLNA/UPnP          │
        │ └─ Transcodificação   │
        └──────────────────────┘
Componentes Principais
1. Storage Layer (Camada de Armazenamento)
Responsabilidade: Armazenar os arquivos de vídeo
Suporta:

NAS (Network Attached Storage)
SMB (Samba - compartilhamento Windows)
NFS (Network File System)
Armazenamento local

Acesso: Via caminhos configuráveis na API

2. Database Layer (Camada de Banco de Dados)
Banco de Dados:

Desenvolvimento: SQLite (arquivo único, fácil deploy)
Produção: PostgreSQL (escalável, multi-user)

Tabelas principais:

media - Arquivos de vídeo (título, caminho, tamanho, hash)
metadata - Informações do TMDb (poster, sinopse, elenco)
users - Perfis de usuário
watch_history - Histórico de visualização
subtitles - Legendas disponíveis


3. Server Layer (Camada de Servidor)
Framework: Python FastAPI (async, leve, fácil)
Módulos:
3.1 Scanner (server/app/core/scanner.py)

Varre pastas configuradas em busca de vídeos
Extrai metadados: tamanho, data de modificação, hash
Detecta arquivos novos/deletados
Popula a database

3.2 Metadata (server/app/core/metadata.py)

Consulta TMDb para título, poster, sinopse
Busca legendas no OpenSubtitles
Enfileira downloads de thumbs
Salva tudo no BD

3.3 Transcoder (server/app/core/transcoder.py)

Invoca FFmpeg para transcodificação
Gera HLS chunks on-the-fly
Bitrate ladder (múltiplas qualidades)
Burn-in de legendas (opcional)

3.4 API Endpoints (server/app/api/v1/)

GET /media - Lista de vídeos
GET /media/{id} - Detalhes de um vídeo
POST /scan - Iniciar scan manual
GET /stream/{id} - Obter URL de streaming
GET /health - Health check


4. Frontend Layer (Camada de Apresentação)
Framework: React + Tailwind CSS + PWA
Páginas:

Home: Grid de capas, Continue Watching, Recently Added
Player: Reprodução com controles (play, pause, seek, legendas)
Search: Busca e filtros
Settings: Configurações, perfis, hidden folders
Profile: Histórico pessoal, watchlist

Recursos:

PWA (instalável na tela inicial)
Offline mode (cache básico)
Suporte a controle remoto (Xbox)
Responsivo (mobile, tablet, desktop)


5. Core Layer (Camada C++)
Linguagem: C++ com libVLC
Funcionalidades:
5.1 Player (core/src/Player/VLCWrapper.cpp)

Encapsula libVLC
Play/pause/seek/stop
Seleção de áudio/legendas
Obtenção de duração e posição

5.2 Stream Server (core/src/Player/StreamServer.cpp)

HTTP server local (C++)
Expõe URLs HLS
Suporte a Range requests (seek eficiente)

5.3 Transcoder (core/src/Transcoder/FFmpegInvoker.cpp)

Wrapper para FFmpeg
Gera HLS segments on-demand
Aplica filtros (legenda, redimensionamento)

5.4 DLNA/UPnP (core/src/Device/)

Usa libupnpp
Anuncia dispositivo na rede
TVs/Xbox descobrem o servidor


6. Xbox App Layer
Opção 1: PWA (Fase 1)

Progressive Web App
Acesso via Edge no Xbox
Sem instalação necessária

Opção 2: UWP (Fase 2)

Aplicativo nativo C#/.NET
Publicado na Microsoft Store
Melhor integração com Xbox


Fluxos Principais
Fluxo 1: Scan de Biblioteca
1. User clica "Scan" na Settings
2. API POST /scan inicia worker
3. Scanner varre pastas configuradas
4. Para cada vídeo:
   a. Extrai hash e metadata
   b. Consulta TMDb
   c. Enfileira thumbnail download
   d. Insere no BD
5. Frontend recebe notificação
6. Grid atualiza com novos vídeos
Fluxo 2: Streaming
1. User clica em um vídeo
2. Frontend faz GET /stream/{id}
3. Server retorna URL HLS (local ou externo)
4. Frontend abre player (hls.js ou libVLC)
5. Player faz requisição para HLS playlist
6. Server/C++ Core gera segments on-the-fly
7. Player reproduz com adaptive bitrate
8. User consegue fazer seek, mudar legendas, etc
Fluxo 3: DLNA Discovery
1. C++ Core inicia ao boot
2. Usa libupnpp para anunciar dispositivo
3. TV/Xbox na mesma rede detecta o servidor
4. User seleciona "MediaCenter" na TV
5. TV conecta e obtém lista de vídeos via API
6. User seleciona vídeo
7. TV requisita stream via HLS
8. Reprodução acontece

Tecnologias por Camada
CamadaTecnologiaMotivoStorageNAS/SMB/NFSEscalável, compartilhadoDatabaseSQLite/PostgreSQLLeve/robusto, SQL queries simplesServerPython FastAPIAsync, rápido, fácil de manterTranscodificaçãoFFmpegPadrão de indústria, suporta tudoMetadadosTMDb APIBanco de dados de filmes/sériesFrontendReact + TailwindModerno, PWA-friendly, componentesPlayer Webhls.jsSuporte HLS, adaptive bitrateCore PlayerC++ + libVLCPerformance, controle baixo nívelDLNA/UPnPlibupnppDiscovery automáticoXboxPWA (Edge) / UWPNativo ou web

Segurança

Autenticação: JWT tokens na API
HTTPS: Recomendado para acesso remoto
Validação: Todas as entradas sanitizadas
Autorização: Check de permissões por usuário/perfil
CORS: Configurado para trusted origins


Performance

Streaming: Adaptive bitrate (hls.js)
Cache: Browser cache + CDN (opcional)
Database: Índices em campos frequentes
Transcodificação: Paralela (múltiplos workers)
Storage: Lazy loading de thumbs


Escalabilidade
Local (1 usuário):

SQLite suficiente
1 worker de transcodificação

Pequeno network (5-10 usuários):

PostgreSQL
2-4 workers
Load balancer (nginx)

Médio/Grande:

PostgreSQL com replication
Auto-scaling de workers
S3 para storage (opcional)
CDN para thumbs/HLS


Diagrama de Deployment
Internet
   │
   └─► Firewall/Router
        │
        ├─► NAS (Storage)
        │
        ├─► PC/Server (FastAPI + C++ Core)
        │
        └─► TV/Xbox (DLNA Client)

LAN Access:
   Browser → http://server:8000
   Xbox App → http://server:8000/api

Próximas Fases

Fase 1: MVP com scanner, lista básica, streaming
Fase 2: Metadados TMDb, thumbnails
Fase 3: C++ core, libVLC, DLNA
Fase 4: UI avançada (Cover Flow), perfis
Fase 5: Xbox app, Microsoft Store
