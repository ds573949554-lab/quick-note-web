#!/bin/bash
# Build for GitHub Pages
npm run build

# Convert absolute paths to relative for static hosting
sed -i '' 's|href="/_next/|href="./_next/|g; s|src="/_next/|src="./_next/|g' dist/index.html

echo "✅ Build complete!"
echo "Ready to deploy to GitHub Pages"
