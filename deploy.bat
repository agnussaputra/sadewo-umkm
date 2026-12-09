@echo off
echo ============================================
echo   SADEWO UMKM - AUTO DEPLOY 1-KLIK VERCEL
echo ============================================
set /p MSG="Ketik catatan update (Enter untuk default): "
if "%MSG%"=="" set MSG=update: penyempurnaan SADEWO UMKM
git add .
git commit -m "%MSG%"
git push origin main
echo.
echo [SUKSES] Kode terkirim ke GitHub! Vercel sedang otomatis deploy (30-60 detik).
pause
