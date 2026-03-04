#!/bin/bash

# Vite Migration Script - Run this to complete the conversion

echo "🚀 Converting React App to Vite..."

cd frontend

echo "📦 Installing new dependencies..."
npm install @vitejs/plugin-react vite --save-dev

echo "🗑️  Removing old Create React App dependencies..."
npm uninstall react-scripts web-vitals --save

echo "✨ Cleaning up..."
# Note: Manually delete these files or they can coexist:
# - src/index.js (replaced by src/index.jsx)
# - src/App.js (can keep, or use src/App.jsx)
# - public/index.html (root index.html is now the entry point)

echo ""
echo "✅ Vite conversion complete!"
echo ""
echo "📝 Next steps:"
echo "1. Delete old files (optional):"
echo "   - src/index.js"
echo "   - src/App.js (if using .jsx files)"
echo "   - public/index.html"
echo ""
echo "2. Start development server:"
echo "   npm run dev"
echo ""
echo "3. Build for production:"
echo "   npm run build"
echo ""
echo "⚡ Enjoy ultra-fast development with Vite!"
