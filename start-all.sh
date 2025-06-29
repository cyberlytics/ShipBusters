#!/bin/bash
osascript -e 'tell application "Terminal" to do script "npm --prefix ./sys-src/shipbusters-backend start"'
osascript -e 'tell application "Terminal" to do script "npx --prefix ./sys-src/shipbusters-frontend/shipbusters_phaser http-server"'
