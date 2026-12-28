@echo off
chcp 65001 >nul
cd /d "%~dp0"
where py >nul 2>nul
if not errorlevel 1 (
 py -3 -B baslat.py
) else (
 python -B baslat.py
)
if errorlevel 1 (
 echo Python 3.9 veya daha yenisi gerekir. Klasorun tamamini ZIP disina cikarin.
 pause
)
