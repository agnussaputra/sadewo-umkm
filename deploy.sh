#!/usr/bin/env bash
set -e
MSG="${1:-update: penyempurnaan SADEWO UMKM}"
git add .
git commit -m "$MSG"
git push origin main
echo "Sukses! Kode terkirim ke GitHub dan Vercel otomatis melakukan deploy."
