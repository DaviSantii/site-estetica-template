#!/usr/bin/env bash
# Uso: bash scripts/extrair-quadros.sh <video> <nome> <quadros> <foco_x> [inicio_s] [fim_s]
# nome: pasta de saída em public/frames/<nome>. quadros: total (120 a 180).
# foco_x: 0 a 1, posição do recorte 4:5 do celular dentro da largura que sobra.
set -euo pipefail
IN="$1"; NOME="$2"; N="${3:-150}"; FOCO="${4:-0.5}"; INI="${5:-0}"; FIM="${6:-}"
OUT="public/frames/$NOME"
rm -rf "$OUT" && mkdir -p "$OUT/desktop" "$OUT/mobile"

DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
if [ -n "$FIM" ]; then DUR=$(awk "BEGIN{print $FIM-$INI}"); fi
FPS=$(awk "BEGIN{printf \"%.4f\", $N/$DUR}")
CORTE=(-ss "$INI"); [ -n "$FIM" ] && CORTE+=(-to "$FIM")

ffmpeg -v error "${CORTE[@]}" -i "$IN" -an \
  -vf "fps=$FPS,scale=1920:-2:flags=lanczos" -frames:v "$N" \
  -c:v libwebp -quality 74 -compression_level 6 "$OUT/desktop/%04d.webp"

ffmpeg -v error "${CORTE[@]}" -i "$IN" -an \
  -vf "fps=$FPS,crop='min(iw,ih*4/5)':ih:'(iw-min(iw,ih*4/5))*$FOCO':0,scale=860:-2:flags=lanczos" -frames:v "$N" \
  -c:v libwebp -quality 70 -compression_level 6 "$OUT/mobile/%04d.webp"

echo "$NOME: $(ls "$OUT/desktop" | wc -l) desktop, $(ls "$OUT/mobile" | wc -l) celular"
du -sh "$OUT/desktop" "$OUT/mobile"
