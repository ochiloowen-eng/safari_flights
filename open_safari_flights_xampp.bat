@echo off
setlocal

set "APP_URL=http://localhost/safari_flights/"

tasklist /FI "IMAGENAME eq mysqld.exe" 2>NUL | find /I "mysqld.exe" >NUL
if errorlevel 1 (
    start "" /min "C:\xampp\mysql\bin\mysqld.exe" --defaults-file="C:\xampp\mysql\bin\my.ini" --standalone --console
)

tasklist /FI "IMAGENAME eq httpd.exe" 2>NUL | find /I "httpd.exe" >NUL
if errorlevel 1 (
    start "" /min "C:\xampp\apache\bin\httpd.exe"
)

timeout /t 2 /nobreak >NUL
start "" "%APP_URL%"

echo Safari Flights is available at %APP_URL%
endlocal
