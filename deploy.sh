#!/bin/bash
# Deploy to GitHub Pages
npm run build
git add .
git commit -m "Deploy to GitHub Pages"
git push origin main

# Deploy to GitHub Pages
npm install -g gh-pages
gh-pages -d build
