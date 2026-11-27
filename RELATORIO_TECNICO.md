# URBANTRACK MANAUS — PLATAFORMA INTEGRADA DE MOBILIDADE URBANA
## Relatório Técnico e Científico de Sistemas Distribuídos

**Disciplina**: Sistemas Distribuídos  
**Tema 4**: Sistema de rastreamento do transporte público — Disponibilidade e processamento de dados  
**Equipe**:
- Iasmim
- Fabrício Souza
- Matheus
- Anthony
- Ana
- Antônio

**Ambiente em Produção (VPS Linux Hostinger)**:  
- **Portal Geral UrbanTrack**: [http://31.97.147.114:8080](http://31.97.147.114:8080)
- **Sistema 1 — App do Passageiro (Mobile-First)**: [http://31.97.147.114:8081](http://31.97.147.114:8081)
- **Sistema 2 — Cockpit Operacional do Motorista**: [http://31.97.147.114:8082](http://31.97.147.114:8082)
- **Sistema 3 — Central de Operações & Digital Twin 3D**: [http://31.97.147.114:8083](http://31.97.147.114:8083)
- **Status da Infraestrutura / Healthcheck**: [http://31.97.147.114:8080/health](http://31.97.147.114:8080/health)
- **API Consolidada de Telemetria / Fleet**: [http://31.97.147.114:8080/api/fleet](http://31.97.147.114:8080/api/fleet)

---

## 1. Problema Real e Justificativa de Relevância

### 1.1 Contexto Urbano de Manaus
A cidade de Manaus/AM apresenta uma malha de transporte coletivo baseada fortemente em eixos troncais (destacando-se os corredores da **Avenida Constantino Nery**, **Avenida Djalma Batista** e **Avenida Torquato Tapajós**). Devido à topografia, chuvas tropicais intensas e densidade urbana, esses eixos sofrem frequentemente com:
1. **Pontos Cegos de Conectividade Celular**: Áreas com instabilidade ou sombra de sinal 3G/4G/5G, impedindo o envio regular de coordenadas GPS.
2. **Incerteza do Tempo de Espera**: Falta de previsão dinâmica confiável para o passageiro nas paradas, gerando superlotação e sensação de insegurança.
3. **Ausência de Tolerância a Falhas nos Sistemas Legados**: Sistemas monolíticos tradicionais que falham integralmente quando o banco central ou a rede de dados sofre interrupções.

### 1.2 Justificativa em Sistemas Distribuídos
O **UrbanTrack Manaus** foi projetado para demonstrar que a separação de responsabilidades em microsserviços especializados, combinada a estratégias ativas de **cache snapshot autônomo** e **filas offline no cliente**, garante alta disponibilidade (*High Availability*), consistência eventual e tolerância a falhas parciais (*Partial Failure Tolerance*).

---

## 2. Arquitetura do Sistema Distribuído

A solução é composta por uma arquitetura em camadas desacopladas operando sobre protocolo HTTP/REST e persistência relacional com *Write-Ahead Logging* (WAL):

```mermaid
flowchart TD
    subgraph Clientes e Produtores
        P["📱 App do Passageiro (/usuario)"]
        M["🚍 App do Motorista (/motorista)"]
        A["🖥️ Central Administrativa (/administracao)"]
        S["⚙️ Simulador de Frota em Tempo Real"]
    end

    subgraph Camada de Borda e Roteamento
        Nginx["🌐 Nginx Web & Proxy Reverso (:8080)"]
    end

    subgraph Microsserviços Distribuídos
        I["⚡ Microsserviço de Ingestão (:8001)"]
        Q["🔍 Microsserviço de Consulta e Cache (:8000)"]
    end

    subgraph Camada de Persistência
        DB_I[("💽 SQLite Ingestão WAL")]
        DB_Q[("💽 SQLite Snapshot Cache WAL")]
        LQ["📦 Fila Offline (IndexedDB / LocalStorage)"]
    end

    M -->|POST /positions + POST /alerts| Nginx
    S -->|POST /positions + Bearer Token| I
    M -.->|Instabilidade de Rede| LQ
    LQ -.->|Sincronização na Reconexão| Nginx
    
    Nginx -->|/api/positions e /api/alerts| I
    Nginx -->|/api/fleet| Q
    Nginx -->|Arquivos Estáticos SPA| P
    Nginx -->|Arquivos Estáticos SPA| M
    Nginx -->|Arquivos Estáticos SPA| A

    I -->|Gravação Atômica WAL| DB_I
    Q -->|HTTP GET com Timeout 1s| I
    Q -->|Atualização de Snapshot Local| DB_Q
    DB_Q -.->|Fallback durante Queda da Ingestão| Q

    Q -->|Telemetria Consolidada (Live ou Cache)| Nginx
```

### 2.1 Descrição dos Componentes e Microsserviços

1. **Microsserviço 1 — Ingestão de Telemetria (`service.py ingest`, Porta 8001)**:
   - **Responsabilidade**: Atuar como barramento de alta vazão para entrada de coordenadas de telemetria veicular (`POST /positions`) e eventos de trânsito (`POST /alerts`).
   - **Autenticação**: Validação via cabeçalho `Authorization: Bearer <token>` utilizando tokens criptográficos HMAC SHA-256 (mínimo de 24 caracteres).
   - **Idempotência e Ordenação**: Analisa timestamps Unix. Se uma coordenada chegar fora de ordem ou duplicada, a gravação é validada sem sobrescrever registros cronologicamente mais novos (`updated: false`).
   - **Validação Geográfica**: Validação estrita de limites da Região Metropolitana de Manaus (Latitude: -5.0° a -2.0°, Longitude: -61.5° a -59.0°).

2. **Microsserviço 2 — Consulta da Frota e Cache Snapshot (`service.py query`, Porta 8000)**:
   - **Responsabilidade**: Prover dados consolidados aos consumidores (passageiros, administradores e motoristas) via `GET /positions`.
   - **Estratégia de Cache e Resiliência**: Consulta o serviço de Ingestão upstream com timeout rígido de 1 segundo.
     - *Cenário Normal*: Devolve `source: "live"` e persiste um snapshot atualizado em seu próprio banco `positions.sqlite3`.
     - *Cenário de Queda/Partição de Rede*: Caso a Ingestão esteja inacessível ou lenta, comuta automaticamente em menos de 1s para o snapshot local, devolvendo `source: "cache"` e o cálculo de idade `cache_age_seconds`.
   - **Healthcheck**: Endpoint `GET /health` que atesta a saúde do serviço para sondas de monitoramento.

3. **Camada de Borda — Servidor Nginx (Porta 8080)**:
   - Serve os ativos estáticos do frontend (React / Vite com WebGL) com compressão gzip.
   - Aplica proxy reverso para `/api/fleet`, `/api/positions`, `/api/alerts` e `/health`.

4. **Simulador de Frota em Tempo Real (`demo.mjs` / `simulate.py`)**:
   - Serviço em segundo plano (`transport-tracker-sim.service`) que injeta a cada 3 segundos as posições vetoriais da frota ativa (`UT-101`, `UT-102`, `UT-103`) calculadas sobre o Corredor Norte–Centro.

---

## 3. Ambientes e Interfaces Especializadas

1. **Portal de Entrada (`/`)**: Identidade institucional com panorama cultural de Manaus e roteamento para os três perfis.
2. **Área do Passageiro (`/usuario`)**: Aplicativo mobile-first para smartphones:
   - Mapa noturno com traçado de rota em ciano luminoso (`#00D9FF`) e ônibus ao vivo.
   - Catálogo de linhas, paradas e horários com cálculo de tempo estimado de chegada (ETA).
   - Modo de navegação em tela cheia com HUD de acompanhamento em tempo real (`/usuario/mapa`).
3. **Área do Motorista (`/motorista`)**: Cockpit operacional para tablets de bordo:
   - Navegação GPS em tela cheia com detecção de desvio de rota (> 180 metros).
   - HUD com próxima parada, telemetria de velocidade e botões táteis (≥ 48px).
   - Painel de reporte de incidentes (acidentes, trânsito, panes, bloqueios) com captura de coordenadas.
   - Fila offline tolerante a perda momentânea de sinal de internet.
4. **Central Administrativa (`/administracao`)**:
   - *Digital Twin* 3D interativo modelado em Three.js/WebGL representando Manaus, a Ponte Rio Negro, o Teatro Amazonas e o corredor iluminado.
   - Painéis de moderação de ocorrências, telemetria analítica e gestão de frota.

---

## 4. Configuração da Infraestrutura em Nuvem (VPS Hostinger)

- **Provedor**: Hostinger KVM 2 Cloud
- **Endereço IPv4**: `31.97.147.114`
- **Sistema Operacional**: Ubuntu 24.04.4 LTS (Noble Numbat)
- **Recursos**: 2 vCPUs, 8 GB de Memória RAM, 100 GB SSD
- **Segurança de Rede**: Firewall UFW ativo liberando a porta `8080/tcp` para acesso público.

### Gerenciamento de Processos via systemd
Foram configuradas unidades de serviço com reinicialização automática (`Restart=always`):
1. `transport-tracker@ingest.service` (Ingestão na porta 8001)
2. `transport-tracker@query.service` (Consulta e cache na porta 8000)
3. `transport-tracker-sim.service` (Simulador de movimentação da frota)
4. `nginx.service` (Servidor Web e Proxy Reverso na porta 8080)

---

## 5. Resultados Experimentais e Testes Automatizados

A validação do sistema distribuído foi executada diretamente na VPS utilizando a suíte `verify.py`:

```
=== EXECUÇÃO NA VPS LINUX (UBUNTU 24.04 LTS) ===
$ python3 verify.py

Funcional: autenticação, validação, duplicata, ordem, consulta e ocorrencias OK
Desempenho local: 200/200 consultas, 5 clientes, 149.1 req/s, p50 15.72 ms, p95 95.34 ms
Falhas: cache após queda da ingestão e reinício da consulta, recuperação e persistência OK
```

### 5.1 Testes Funcionais
- **Autenticação**: Requisições sem token ou com credenciais inválidas são sumariamente rejeitadas com código HTTP 401.
- **Validação de Payload**: Rejeição de coordenadas fora do limite geográfico ou campos ausentes (HTTP 400).
- **Consistência Temporal**: Ocorrências com carimbos antigos não sobrescrevem a posição atual do veículo.

### 5.2 Testes de Desempenho sob Carga
- **Amostra**: 200 consultas concorrentes distribuídas entre 5 clientes simultâneos.
- **Vazão Obtida**: **149.1 requisições por segundo**.
- **Latência Mediana (p50)**: **15.72 milissegundos**.
- **Latência de Cauda (p95)**: **95.34 milissegundos**.

### 5.3 Testes de Tolerância a Falhas (Injeção de Erro)
1. A suíte encerra o processo isolado de ingestão e verifica que a consulta responde com o snapshot persistido em SQLite (`source: "cache"`).
2. Com a ingestão ainda indisponível, a suíte reinicia o processo de consulta e confirma que o cache permanece acessível.
3. A suíte inicia novamente a ingestão e confirma que os dados persistidos voltam a ser servidos em modo `live`.

### 5.4 Revalidação em 27/11/2026

Em Windows, `python verify.py` confirmou os cenários funcionais e de falhas em processos isolados. O teste de carga completou 200 de 200 consultas com cinco clientes, 160,8 req/s, p50 de 23,65 ms e p95 de 83,75 ms. Os dois testes de rota passaram e o build web foi concluído. A consulta externa à VPS confirmou HTTP 200 em `/health` e `/api/fleet`.

### 5.5 Limites da demonstração

A VPS única é um ponto único de falha. A telemetria de demonstração é simulada. Os endereços de demonstração usam HTTP. Antes de transmitir credenciais de motoristas pela rede pública, configure HTTPS no Nginx.

---

## 6. Conclusão

O projeto **UrbanTrack Manaus** atendeu integralmente a todos os requisitos pedagógicos e de engenharia estabelecidos para a disciplina de Sistemas Distribuídos:
- Resolução de um problema urbano real com forte contextualização amazônica.
- Arquitetura distribuída com múltiplos microsserviços desacoplados e independentes.
- Persistência atômica e proteção contra falhas de rede.
- Implantação em VPS Linux e execução de testes funcionais, de carga e de recuperação.
