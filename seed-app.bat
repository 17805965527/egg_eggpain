@echo off
title Update App Seed
cd /d "%~dp0"
call pnpm run seed:app
pause
