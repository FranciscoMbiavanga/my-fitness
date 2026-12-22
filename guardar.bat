@echo off
chcp 65001 >nul
title MY FITNESS - Guardar no GitHub
cd /d "%~dp0"

set "GIT=git"
where git >nul 2>nul || set "GIT=C:\Program Files\Git\cmd\git.exe"

echo A guardar a MY FITNESS no GitHub...
echo.
"%GIT%" add -A
"%GIT%" diff --cached --quiet
if %errorlevel%==0 (
  echo Nao ha alteracoes novas para guardar.
) else (
  "%GIT%" commit -m "Alteracoes de %date% %time:~0,5%"
)
"%GIT%" push
if errorlevel 1 (
  echo.
  echo ERRO: nao foi possivel enviar para o GitHub. Verifica a internet ou inicia sessao com: gh auth login --web
) else (
  echo.
  echo Guardado com sucesso em https://github.com/FranciscoMbiavanga/my-fitness
)
echo.
pause
