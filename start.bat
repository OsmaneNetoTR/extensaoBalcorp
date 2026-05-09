@echo off
setlocal
cd /d "%~dp0"

set "BACKEND_TITLE=RM-Backend"
set "FRONTEND_TITLE=RM-Frontend"

:: Checa se ja esta rodando pelo titulo da janela
tasklist /fi "WINDOWTITLE eq %BACKEND_TITLE%*" /fo csv /nh 2>nul | findstr /i "cmd" >nul
set "RUNNING=%errorlevel%"

if %RUNNING%==0 (
    echo ============================================
    echo   Parando e recompilando...
    echo ============================================
    echo.
    taskkill /fi "WINDOWTITLE eq %BACKEND_TITLE%*" /f /t >nul 2>&1
    taskkill /fi "WINDOWTITLE eq %FRONTEND_TITLE%*" /f /t >nul 2>&1
    timeout /t 2 /nobreak >nul

    echo Recompilando backend...
    cd /d "%~dp0backend"
    call mvnw.cmd compile -q
    if errorlevel 1 (
        echo.
        echo [ERRO] Compilacao falhou! Verifique os erros acima.
        pause
        exit /b 1
    )
    echo Compilado com sucesso.
    echo.
    cd /d "%~dp0"
)

echo ============================================
echo   Routine Manager - Iniciando...
echo ============================================
echo.

echo [1/2] Backend (Spring Boot)...
start "%BACKEND_TITLE%" /min cmd /c "cd /d "%~dp0backend" && mvnw.cmd spring-boot:run"

echo [2/2] Frontend (React + Vite)...
start "%FRONTEND_TITLE%" /min cmd /c "cd /d "%~dp0frontend" && npm run dev"

echo.
echo ============================================
echo   Backend:  http://localhost:8080
echo   H2 DB:    http://localhost:8080/h2-console
echo   Frontend: http://localhost:5173
echo ============================================
echo.
echo   Execute novamente para recompilar.
echo.
