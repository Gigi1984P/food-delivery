#!/bin/bash
set -e

echo "🚀 Food Delivery Setup"

# Node modules installieren
echo "📦 Installiere Abhängigkeiten..."
npm install

# Datenbank Schema pushen
echo "🗄️  Pushe DB Schema..."
npm run db:push

echo "✅ Setup abgeschlossen. Starte mit: npm run dev"
