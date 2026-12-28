@echo off
rem Kitchen screen with automatic silent printing (prints to the Windows default printer)
start "" chrome --kiosk-printing --autoplay-policy=no-user-gesture-required --user-data-dir="%LOCALAPPDATA%\SedapKitchenChrome" --app=https://nusohrifki-cpu.github.io/Sedap-POS/kitchen.html
