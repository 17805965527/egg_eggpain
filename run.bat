
@echo off
title WeChat Online

cd /d "%~dp0"

set PWA_HTTPS=1
cmd /k "pnpm run dev"
