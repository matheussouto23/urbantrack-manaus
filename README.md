# UrbanTrack Manaus

Projeto de sistemas distribuídos sobre disponibilidade e processamento de dados no rastreamento de ônibus. Equipe: Iasmim, Fabrício Souza, Matheus, Anthony, Ana e Antônio.

Sem uma posição atualizada, passageiros têm dificuldade para decidir quando sair ou se devem procurar outra linha. O UrbanTrack recebe posições, guarda o histórico e devolve o último registro conhecido de cada veículo, com indicação de dados desatualizados. A demonstração usa três ônibus simulados na região de Manaus.

## Arquitetura

```mermaid
flowchart LR
    S[Simulador de ônibus] -->|HTTP POST com token| A[API de rastreamento]
    A -->|Leitura e escrita| D[(SQLite em volume Docker)]
    C[Cliente de consulta] -->|HTTP GET| A
```

O simulador e a API rodam em contêineres independentes e se comunicam pela rede do Docker Compose. A API usa SQLite em modo WAL. Cada posição é identificada pelo veículo e pelo instante de observação. O reenvio idêntico é idempotente. A consulta usa o instante de observação para tratar mensagens fora de ordem e marca como desatualizado um registro com mais de 15 segundos.

O simulador tenta reenviar a posição pendente em intervalos de 1 a 8 segundos quando a API está indisponível. O Compose tem verificação de saúde da API e política de reinício para os dois serviços. O volume preserva as posições confirmadas após recriar o contêiner. A mensagem pendente fica em memória e pode ser perdida se o simulador parar. Em uma VPS única, a máquina e o disco são pontos únicos de falha.

A escrita exige token. A API valida o tamanho e os valores das mensagens. Os processos rodam sem privilégios de root e a porta publicada fica restrita ao loopback do host.

## Rodar e testar

É necessário Docker com Compose. Para executar o teste automatizado, instale também Python 3.12 ou compatível. Em Linux, execute na raiz do projeto:

```sh
export TRACK_TOKEN="$(openssl rand -hex 32)"
docker compose up --build -d
curl --fail http://127.0.0.1:8000/health
curl --fail http://127.0.0.1:8000/vehicles
python3 verify.py
```

No PowerShell, use `$env:TRACK_TOKEN = [guid]::NewGuid().ToString('N')` e `python verify.py`. Mantenha a mesma variável para todos os comandos do Compose. O teste interrompe e recria a API e insere posições de teste. Execute em ambiente de demonstração.

| Método e rota | Comportamento |
| --- | --- |
| GET /health | Retorna 200 se o banco responder ou 503 se estiver indisponível. |
| GET /vehicles | Retorna a última posição conhecida de cada veículo e o campo booleano stale. |
| POST /positions | Recebe vehicle, route, lat, lon e observed_at (segundos Unix em UTC). Envie Authorization: Bearer com o token. |

## Resultados locais

Testes executados em 27/11/2026 em contêineres Linux no Docker Desktop para Windows.

| Teste | Resultado |
| --- | --- |
| Funcional | Ingestão do simulador, autenticação, validação, inserção, reenvio idempotente, conflito e chegada fora de ordem verificados. |
| Desempenho | 200 de 200 consultas com HTTP 200, quatro clientes concorrentes, 823,6 req/s, p50 de 3,0 ms e p95 de 8,7 ms. |
| Falha | API inacessível durante a parada. Após recriar seu contêiner, a posição gravada permaneceu consultável e a ingestão voltou. |

Os números descrevem uma execução local de leitura com poucos veículos. A capacidade em uma VPS e com um histórico maior ainda precisa ser medida.

## Configuração em VPS Linux

Use uma VPS com Git, OpenSSL, Python e Docker Compose instalados. Configure SSH com chave e restrinja a porta SSH no firewall do provedor. Mantenha a porta 8000 restrita ao loopback, conforme o Compose.

```sh
git clone https://github.com/matheussouto23/urbantrack-manaus.git
cd urbantrack-manaus
umask 077
if [ ! -e .env ]; then
  printf 'TRACK_TOKEN=%s\n' "$(openssl rand -hex 32)" > .env
fi
set -a
. ./.env
set +a
docker compose up --build -d
docker compose ps
python3 verify.py
```

Para demonstrar a partir de outra máquina, abra um túnel com `ssh -N -L 8000:127.0.0.1:8000 usuario@IP_DA_VPS` e consulte o endereço local pela porta 8000. Se houver requisito de acesso público, configure um proxy HTTPS na VPS. Use `docker compose logs --tail=50 api simulator` para registrar evidências da recuperação. Preserve o volume de dados entre implantações.

## Pendências do trabalho

- Configurar a VPS da equipe, subir os serviços e repetir os testes nela. Registrar configuração, data, disponibilidade, latências e logs do teste de recuperação.
- Integrar uma fonte real de posições caso a demonstração exija acompanhar veículos em operação. Os identificadores e trajetos atuais são fictícios.
