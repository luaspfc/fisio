#!/bin/sh
# "Primeira consulta" — Fisiocerto · rebuild the whole film with one command:  sh build.sh [--vo]
#   --vo  re-synthesise the voice (Kokoro pf_dora) and re-check it with Whisper (word timings)
# Needs the Lemo-Opuscar library (LIB), Node 20+, ffmpeg 7+.
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
PY="$LIB/.venv/bin/python"; SZ="--size 1080x1920"
cd "$LIB"
if [ "$1" = "--vo" ]; then
  $PY core/tts/tts.py "$HERE/lines.json" "$HERE/voices"
  WHISPER_MODEL=small $PY core/tts/asr_check.py "$HERE/lines.json" "$HERE/voices" --lang pt
  $PY "$HERE/tools/fix_words.py"
fi
node core/render/events.mjs "$HERE" $SZ
$PY "$HERE/music.py"
$PY "$HERE/mix.py"
node core/render/video.mjs "$HERE" $SZ --fps 24 --workers 4 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/primeira-consulta.mp4" 24 1
node "$HERE/tools/subs.mjs" && $PY core/render/srt.py "$HERE/out/subs.json" "$HERE/primeira-consulta.srt"
node core/render/still.mjs "$HERE" 44.6 $SZ --q nosubs=1 --prefix po_ --out "$HERE/out/stills" && cp "$HERE/out/stills/po_44.6.jpg" "$HERE/poster.jpg"
echo "built $HERE/primeira-consulta.mp4"
