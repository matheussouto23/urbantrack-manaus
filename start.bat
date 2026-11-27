@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

cd /d "%~dp0"
title UrbanTrack Manaus - Plataforma de Rastreamento

echo ============================================================
echo           URBANTRACK MANAUS - INICIALIZADOR LOCAL
echo ============================================================
echo.

:: 1. Verificacao de pre-requisitos
echo [INFO] Verificando dependencias do sistema...

where python >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERRO] Python nao foi encontrado no PATH do sistema.
    echo Por favor, instale o Python 3.9+ e adicione-o ao PATH.
    echo.
    pause
    exit /b 1
)

where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERRO] Node.js nao foi encontrado no PATH do sistema.
    echo Por favor, instale o Node.js 22+ e adicione-o ao PATH.
    echo.
    pause
    exit /b 1
)

:: 2. Verificacao das dependencias do frontend (Vite)
if not exist "node_modules\vite\bin\vite.js" (
    echo [AVISO] Dependencias do Node.js nao encontradas. Instalando com pnpm...
    call npx pnpm install
    if %errorlevel% neq 0 (
        echo [ERRO] Falha ao instalar dependencias do Node.js.
        pause
        exit /b 1
    )
)

echo [OK] Ambiente pronto.
echo.

:: 3. Tratamento de argumentos por linha de comando
if /i "%~1"=="test" goto run_tests
if /i "%~1"=="--test" goto run_tests
if /i "%~1"=="demo" goto run_demo
if /i "%~1"=="--demo" goto run_demo
if /i "%~1"=="manual" goto run_manual

:: 4. Menu de inicializacao com contagem regressiva de 5 segundos
echo ============================================================
echo  Escolha como deseja testar a plataforma:
echo ============================================================
echo  [1] Iniciar Plataforma Completa (Modo Demo 3D + Navegador) [Padrao]
echo  [2] Executar Bateria de Testes Automatizados (Rotas, Carga, Cache)
echo  [3] Iniciar Plataforma em Modo Manual (sem veiculos virtuais)
echo  [4] Executar Testes e Iniciar a Plataforma em seguida
echo  [0] Sair
echo ============================================================
echo.

choice /c 12340 /t 5 /d 1 /m "Selecione uma opcao (ou aguarde para iniciar o Modo Demo): "
set opt=%errorlevel%

if "%opt%"=="1" goto run_demo
if "%opt%"=="2" goto run_tests
if "%opt%"=="3" goto run_manual
if "%opt%"=="4" goto run_tests_and_demo
if "%opt%"=="5" goto end

goto run_demo

:run_demo
echo.
echo ============================================================
echo  Iniciando UrbanTrack Manaus em Modo Demonstracao...
echo  - Servico de Ingestao: http://127.0.0.1:8001
echo  - Servico de Consulta: http://127.0.0.1:8000
echo  - Interface Web / 3D:  http://127.0.0.1:5173
echo ============================================================
echo.
echo Abrindo navegador em 3 segundos...
start /b cmd /c "timeout /t 3 /nobreak >nul & start http://127.0.0.1:5173"
python run_web.py --demo
goto end

:run_manual
echo.
echo ============================================================
echo  Iniciando UrbanTrack Manaus em Modo Manual...
echo  - Interface Web: http://127.0.0.1:5173
echo ============================================================
echo.
echo Abrindo navegador em 3 segundos...
start /b cmd /c "timeout /t 3 /nobreak >nul & start http://127.0.0.1:5173"
python run_web.py
goto end

:run_tests
echo.
echo ============================================================
echo  Executando Testes Automatizados...
echo ============================================================
echo.
echo [1/2] Testando regras de trajeto e projecao (Node.js)...
node --test web/route.test.js
if %errorlevel% neq 0 (
    echo [FALHA] Testes unitarios do frontend falharam.
    pause
    exit /b %errorlevel%
)
echo.
echo [2/2] Testando ingestao, cache, carga e recuperacao (Python verify.py)...
python verify.py
if %errorlevel% neq 0 (
    echo [FALHA] Suite de verificacao do backend falhou.
    pause
    exit /b %errorlevel%
)
echo.
echo ============================================================
echo  TODOS OS TESTES PASSARAM COM SUCESSO!
echo ============================================================
echo.
pause
goto end

:run_tests_and_demo
echo.
echo ============================================================
echo  [1/2] Executando Validacoes Preliminares...
echo ============================================================
node --test web/route.test.js
if %errorlevel% neq 0 (
    echo [FALHA] Testes unitarios falharam. Interrompendo inicializacao.
    pause
    exit /b %errorlevel%
)
python verify.py
if %errorlevel% neq 0 (
    echo [FALHA] Verificacao backend falhou. Interrompendo inicializacao.
    pause
    exit /b %errorlevel%
)
echo.
echo [2/2] Testes concluidos com sucesso! Iniciando a plataforma...
timeout /t 2 /nobreak >nul
goto run_demo

:end
exit /b 0
