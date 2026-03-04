@echo off
REM Vite Migration Script for Windows

echo.
echo 🚀 Converting React App to Vite...
echo.

cd frontend

echo 📦 Installing Vite and plugin...
call npm install @vitejs/plugin-react vite --save-dev

echo.
echo 🗑️  Removing Create React App dependencies...
call npm uninstall react-scripts web-vitals --save

echo.
echo ✨ Setup complete!
echo.
echo ✅ Vite configuration files created:
echo    - vite.config.js
echo    - index.html (root)
echo    - src/index.jsx
echo    - src/App.jsx
echo.
echo 📝 Optional cleanup (you can keep old .js files):
echo    - Delete src/index.js (replaced by src/index.jsx)
echo    - Delete src/App.js (we created src/App.jsx)
echo    - Delete public/index.html (use root index.html)
echo.
echo 🚀 Start development:
echo    npm run dev
echo.
echo 🔨 Build for production:
echo    npm run build
echo.
echo ⚡ You now have ultra-fast development with Vite!
echo.
pause
