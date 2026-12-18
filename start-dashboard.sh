#!/bin/sh
cd "$(dirname "$0")"
npm run build && (sleep 2; (open http://localhost:4173 || xdg-open http://localhost:4173) 2>/dev/null &) ; npm run dev
