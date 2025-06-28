@echo off
start "" cmd /k "npm --prefix sys-src\shipbusters-backend start"
start "" cmd /k "cd sys-src\shipbusters-frontend\shipbusters_phaser && npx http-server -o"

