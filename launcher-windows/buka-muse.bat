@echo off
chcp 65001 >nul
title Launcher Muse - Multi Akun Pro
rem ============================================================
rem  Multi Akun Pro - Launcher Muse (Windows)
rem  Membuka muse.ai di profil Chrome yang berbeda-beda,
rem  supaya tiap akun Muse tetap login di jendelanya sendiri.
rem  Tidak menyimpan kata sandi apa pun - login tetap di Chrome.
rem ============================================================
set "CHROME=C:\Program Files\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" (
  echo Chrome tidak ditemukan di lokasi standar.
  echo Edit file ini dan ubah baris set "CHROME=..." sesuai lokasi Chrome di laptop Bos.
  pause
  exit /b
)
:menu
cls
echo  ======================================
echo   Multi Akun Pro - Buka Muse
echo  ======================================
echo.
echo   [1] Muse 1
echo   [2] Muse 2
echo   [3] Muse 3
echo   [0] Keluar
echo.
set /p PILIH="Pilih nomor Muse (0-3): "
if "%PILIH%"=="1" start "" "%CHROME%" --profile-directory="Default" "https://muse.ai"
if "%PILIH%"=="2" start "" "%CHROME%" --profile-directory="Profile 1" "https://muse.ai"
if "%PILIH%"=="3" start "" "%CHROME%" --profile-directory="Profile 2" "https://muse.ai"
if "%PILIH%"=="0" exit /b
goto menu
