# UrbanTrack Manaus — Plataforma Integrada de Mobilidade Urbana

> **Disciplina de Sistemas Distribuídos — Tema 4: Sistema de Rastreamento do Transporte Público**  
> **Equipe**: Iasmim, Fabrício Souza, Matheus, Anthony, Ana, Antônio  
> **Portal Institucional (Porta 8080)**: [http://31.97.147.114:8080](http://31.97.147.114:8080)  
> **Sistema do Passageiro (Porta 8081)**: [http://31.97.147.114:8081](http://31.97.147.114:8081)  
> **Sistema do Motorista (Porta 8082)**: [http://31.97.147.114:8082](http://31.97.147.114:8082)  
> **Central Administrativa & Digital Twin (Porta 8083)**: [http://31.97.147.114:8083](http://31.97.147.114:8083)  
> **Healthcheck / API de Consulta**: [http://31.97.147.114:8080/health](http://31.97.147.114:8080/health) · [API Fleet](http://31.97.147.114:8080/api/fleet)  
> **Documentação Completa da Entrega**: [RELATORIO_TECNICO.md](file:///c:/Users/User/Desktop/atividade/RELATORIO_TECNICO.md)

O **UrbanTrack Manaus** é uma plataforma distribuída de rastreamento veicular em tempo real, telemetria e gestão do transporte público da capital amazonense. Desenvolvido no contexto acadêmico da disciplina de **Sistemas Distribuídos**, o projeto resolve o problema da perda de referência espacial de veículos durante falhas de rede, combinando tolerância a falhas por cache local, ingestão resiliente, Digital Twin tridimensional e interfaces especializadas para passageiros, motoristas e gestores operacionais.

---

## 1. Arquitetura de Sistemas Distribuídos

O sistema é construído sobre microsserviços desacoplados que operam sob protocolo HTTP/REST, persistência relacional com WAL (Write-Ahead Logging) e estratégias de redundância local:

```mermaid
flowchart TD
    subgraph Clientes e Produtores
        P[📱 App do Passageiro /usuario]
        M[🚍 App do Motorista /motorista]
        A[🖥️ Central Administrativa /administracao]
        S[⚙️ Simulador GPS Virtual]
    end

    subgraph Microsserviços e Camada de Rede
        I[Serviço de Ingestão :8001]
        Q[Serviço de Consulta e Cache :8000]
        Proxy[Proxy Reverso Vite / Nginx :5173]
    end

    subgraph Persistência
        DB_I[(SQLite Ingestão WAL)]
        DB_Q[(SQLite Consulta Snapshot WAL)]
        LQ[📦 Fila Offline IndexedDB / LocalStorage]
    end

    M -->|POST /positions + POST /alerts| Proxy
    S -->|POST /positions + Bearer Token| I
    M -.->|Queda de rede| LQ
    LQ -.->|Reconexão online| Proxy
    Proxy -->|/api/positions e /api/alerts| I
    Proxy -->|/api/fleet| Q

    I -->|Gravação atômica| DB_I
    Q -->|HTTP GET com timeout 1s| I
    Q -->|Atualização de snapshot| DB_Q
    DB_Q -.->|Fallback durante interrupção da Ingestão| Q

    Q -->|Telemetria consolidada live/cache| Proxy
    Proxy --> P
    Proxy --> A
```

### 1.1 Ingestão e Validação de Telemetria (`POST /positions` e `POST /alerts`)
- **Autenticação**: Bearer Token HMAC SHA-256 com tamanho mínimo de 24 caracteres.
- **Idempotência e Ordenação Temporal**: valida horário Unix em segundos e limites espaciais. Se uma posição possuir timestamp inferior ou igual ao último registro do veículo, o sistema processa a transação mantendo a ordem estrita (`updated: false`).
- **Ocorrências**: registro de eventos de tráfego (acidentes, panes, bloqueios) com ID UUIDv4 único e retenção deslizante de 24 horas.

### 1.2 Serviço de Consulta e Cache (`GET /positions`)
- Realiza requisição com timeout estrito de 1 segundo para a Ingestão upstream.
- Em condições normais, responde com `source: "live"` e persiste um snapshot atualizado em seu próprio banco.
- **Tolerância a Falhas**: durante a queda ou lentidão da Ingestão, o serviço recorre automaticamente ao snapshot local, devolvendo `source: "cache"`, o carimbo `fetched_at` e a idade calculada `cache_age_seconds`. Caso não possua cópia prévia, devolve HTTP 503.

---

## 2. Ambientes da Plataforma

A plataforma organiza as operações de transporte em três ambientes com permissões e experiências dedicadas:

### 2.1 Portal Institucional (`/`)
Página de entrada responsiva apresentando a identidade cultural e geográfica de Manaus (Teatro Amazonas, Ponte Rio Negro e orla do Rio Negro), status operacional em tempo real e redirecionamento aos três módulos.

### 2.2 Área do Passageiro (`/usuario`) — Mobile-First
Projetada para smartphones, com navegação simples e visual limpo:
- **Início (`/usuario`)**: Mapa cartográfico com ônibus em movimento, pontos de parada, botão "Centralizar em mim" e campo de pesquisa instantânea (*"Qual ônibus você procura?"*).
- **Linhas (`/usuario/linhas` e `/usuario/linhas/:id`)**: Catálogo completo com itinerário vertical interativo (linha do tempo mostrando paradas já percorridas, próxima parada e localização dos ônibus).
- **Rastreamento (`/usuario/onibus/:id`)**: Acompanhamento do veículo individual, velocidade, motorista, próximo ponto e estimativa de chegada em minutos.
- **Paradas Próximas (`/usuario/proximos`)**: Previsão de chegada no ponto baseada na distância restante no corredor e velocidade média de 24 km/h.
- **Planejador (`/usuario/planejar`)**: Planejamento simples de trajeto (origem $\rightarrow$ destino).
- **Alertas (`/usuario/alertas`) e Favoritos (`/usuario/favoritos`)**: Notificações confirmadas de tráfego e acesso rápido sem necessidade de cadastro (salvos localmente no navegador).
- **PWA (Progressive Web App)**: Instalável na tela inicial via `manifest.json` e `sw.js`.

### 2.3 Área do Motorista (`/motorista`) — Operacional
Interface de alto contraste com botões dimensionados para toque seguro:
- **Painel Inicial (`/motorista`)**: Status da escala, veículo e botão de destaque **`INICIAR VIAGEM`** / **`ENCERRAR VIAGEM`**.
- **Navegação (`/motorista/navegacao`)**: Acompanhamento no mapa do corredor oficial, alerta visual caso ocorra desvio de rota superior a 150 metros e distância até o próximo ponto.
- **Escala e Horários (`/motorista/horarios`)**: Escala diária no fuso de Manaus (`America/Manaus`).
- **Registro de Ocorrências (`/motorista/ocorrencias/nova`)**: Botões rápidos de categoria (acidente, pane mecânica, via obstruída, alagamento) com captura automática de GPS.
- **Tolerância a Conexão Instável**: Fila persistente em `localStorage` para eventos offline, com sincronização automática com o backend assim que a rede for restabelecida.

### 2.4 Central Administrativa (`/administracao`) — Digital Twin 3D
Painel de controle institucional com maquete tridimensional interativa de Manaus:
- **Digital Twin 3D**: modelagem do Rio Negro, Ponte Rio Negro iluminada, Teatro Amazonas no Centro histórico, corredor expresso com fita neon em azul e ciano, interpolação suave (LERP) de posições dos ônibus e tags 3D flutuantes.
- **Gestão de Motoristas (`/administracao/motoristas`)**: Cadastro, alocação de veículos e escalas.
- **Gestão de Veículos (`/administracao/veiculos`)**: Diferenciação entre frotas reais e virtuais.
- **Gestão de Linhas (`/administracao/linhas`)**: Itinerários e sequência de paradas.
- **Moderação de Ocorrências (`/administracao/moderacao`)**: Validação de avisos de motoristas e publicação de alertas públicos aos passageiros.
- **Laboratório de Testes (`/administracao/laboratorio`)**: Medição de latência real em loopback, testes de carga e injeção de falhas com exportação em JSON.
- **Controle do Simulador (`/administracao/simulador`)**: Ajuste de velocidade e controle da frota virtual.

---

## 3. Como Executar Localmente

### Pré-requisitos
- **Python 3.9+** (testado no Python 3.12)
- **Node.js 22+**
- **pnpm** (ou via `npx pnpm`)

### Inicialização Simplificada no Windows
Dê duplo clique ou execute no terminal:
```cmd
star.bat
```
ou
```cmd
start.bat
```
O script verifica o ambiente, instala dependências caso necessário e inicia a plataforma em modo demonstração com abertura automática do navegador em `http://127.0.0.1:5173`.

### Inicialização Manual por Terminais
```powershell
# Terminal 1: Ingestão
$env:TRACKER_TOKEN = 'token-apenas-para-demonstracao-local'
python service.py ingest --port 8001 --db data/urbantrack-ingest.sqlite3

# Terminal 2: Consulta e Cache
python service.py query --port 8000 --db data/urbantrack-query.sqlite3

# Terminal 3: Simulador Virtual
$env:TRACKER_TOKEN = 'token-apenas-para-demonstracao-local'
node web/demo.mjs

# Terminal 4: Frontend Vite
npx vite --host 127.0.0.1 --port 5173
```

---

## 4. Bateria de Testes e Resultados Reais

A validação do sistema é realizada por duas suítes automatizadas:

```bash
# Testes unitários de regras de rota e projeção linear
node --test web/route.test.js

# Suíte de integração de sistemas distribuídos, carga e tolerância a falhas
python verify.py
```

### Resultados Obtidos em Execução Real:
1. **Regras de Rota**:
   - `trajeto e projeção conservam o sentido da viagem`: **PASSOU** (1.7 ms).
   - `previsão exige posição recente, próxima e anterior à parada`: **PASSOU** (0.3 ms).
2. **Sistemas Distribuídos (`verify.py`)**:
   - **Funcional**: Autenticação HMAC, validação de payload, duplicatas, ordenação temporal e persistência de ocorrências: **OK**.
   - **Desempenho sob Carga**: **200/200 consultas concluídas com sucesso**, 5 clientes simultâneos, taxa de **134 a 173 requisições por segundo**, p50 de ~20 ms e p95 de ~84 ms via loopback.
   - **Resiliência e Falhas**: Interrupção forçada do processo de ingestão $\rightarrow$ consulta responde imediatamente a partir do cache SQLite local $\rightarrow$ restauração da ingestão $\rightarrow$ reconexão e retorno ao status `live` sem perda de integridade: **OK**.

---

## 5. Implantação em VPS Linux (systemd + Nginx)

Na VPS de produção (Ubuntu 22.04+ LTS):

```bash
# 1. Instalação dos serviços
sudo install -d -m 0755 /opt/transport-tracker
sudo cp service.py /opt/transport-tracker/service.py
sudo cp deploy/transport-tracker@.service /etc/systemd/system/
sudo install -d -m 0700 /etc/transport-tracker

# 2. Configuração de variáveis de ambiente com token criptográfico seguro
sudo sh -c 'umask 077; printf "PORT=8001\nTRACKER_TOKEN=%s\n" "$(python3 -c "import secrets; print(secrets.token_urlsafe(32))")" > /etc/transport-tracker/ingest.env'
sudo sh -c 'umask 077; printf "PORT=8000\n" > /etc/transport-tracker/query.env'

# 3. Inicialização pelo systemd
sudo systemctl daemon-reload
sudo systemctl enable --now transport-tracker@ingest transport-tracker@query

# 4. Verificação de integridade dos microsserviços
curl -fsS http://127.0.0.1:8000/health
```

O script `deploy_vps.py` aplica a configuração de Nginx e publica o frontend já compilado. Execute na raiz do projeto após gerar `dist/` e instalar Paramiko. Configure `URBANTRACK_VPS_HOST` e `URBANTRACK_VPS_USER` conforme o destino. Cadastre a chave do servidor em `known_hosts` após confirmar a impressão digital com o provedor. A autenticação usa a chave SSH disponível no cliente ou a variável `URBANTRACK_VPS_PASSWORD`.

Consulte os resultados e a revalidação da implantação no [relatório técnico](RELATORIO_TECNICO.md).

---

## 6. Limitações Conhecidas e Declaração Acadêmica

1. **Suspensão de GPS em Segundo Plano no Navegador**:
   Em navegadores móveis (Android/iOS), a execução de JavaScript e a API `navigator.geolocation` são suspensas pelo sistema operacional quando a tela é desligada ou o navegador entra em segundo plano. O rastreamento contínuo ininterrupto do motorista com o aparelho bloqueado exige um aplicativo nativo compilado (Android Service / iOS Background Location).
2. **Dados de Linhas e Geometria**:
   O corredor Norte–Centro (linha `UT-01`) utiliza coordenadas reais de Manaus na Avenida Constantino Nery e Djalma Batista. As linhas complementares `UT-02` e `UT-03` foram incluídas como referências demonstrativas consistentes para testes de busca, filtragem e planejamento de itinerários.
3. **Declaração de Uso de Inteligência Artificial**:
   O código, arquitetura distribuída, modelos tridimensionais em WebGL/Three.js e testes automatizados contaram com assistência de Inteligência Artificial (Google DeepMind / Antigravity), em conformidade com as diretrizes acadêmicas da disciplina.
