@echo off
rem Installs the Pantograph extension for the current user (Illustrator: Window > Extensions > Pantograph).
rem It's unsigned, so this also turns on CEP's PlayerDebugMode, which lets Adobe apps load unsigned extensions.
setlocal
set "SRC=%~dp0extension"
set "DEST=%APPDATA%\Adobe\CEP\extensions\com.scaletool"

if not exist "%SRC%\CSXS\manifest.xml" goto notextracted
if exist "%DEST%" rmdir /s /q "%DEST%"
if exist "%DEST%" goto failed
xcopy "%SRC%" "%DEST%\" /e /i /q /y >nul
if errorlevel 1 goto failed
for %%v in (9 10 11 12 13) do reg add "HKCU\Software\Adobe\CSXS.%%v" /v PlayerDebugMode /t REG_SZ /d 1 /f >nul || goto failed

echo Pantograph is installed.
echo Restart Illustrator, then open Window ^> Extensions ^> Pantograph.
pause
exit /b 0

:notextracted
echo Can't find the extension folder next to this file.
echo Right-click the zip, choose Extract All, then run install-windows.bat from the extracted folder.
pause
exit /b 1

:failed
echo Couldn't install Pantograph. Close Illustrator, then run this again.
pause
exit /b 1
