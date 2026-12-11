
@echo off
title WeChat Online

cd /d E:\wechat-online

set PWA_HTTPS=1
cmd /k "pnpm run dev"
