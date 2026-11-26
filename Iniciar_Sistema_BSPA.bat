@echo off
title BSPA 7169 - Sistema de Legajos e Inscripciones
cd /d "%~dp0"

if not exist "node_modules" (
  echo Instalando dependencias por primera vez...
  call npm install
)

if not exist "dist\index.html" (
  echo Compilando interfaz web...
  call npm run build
)

echo Iniciando servidor del BSPA 7169 en http://localhost:3070 ...
start "" http://localhost:3070
node server/index.js
pause
