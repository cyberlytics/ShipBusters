@echo off
start "" cmd /k "npm --prefix sys-src\shipbusters-backend start"
start "" cmd /k "npx --prefix sys-src\shipbusters-frontend\shipbusters_phaser http-server"
