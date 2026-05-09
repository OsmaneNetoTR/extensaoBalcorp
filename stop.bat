@echo off
echo Parando servidores...
taskkill /fi "WINDOWTITLE eq RM-Backend*" /f /t >nul 2>&1
taskkill /fi "WINDOWTITLE eq RM-Frontend*" /f /t >nul 2>&1
echo Pronto.
