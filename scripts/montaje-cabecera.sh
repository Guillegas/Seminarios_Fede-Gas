#!/bin/bash
# Montaje de la cabecera de la web: versión vertical (móvil) y horizontal (escritorio), en bucle.
# Material: carpeta "Editor IA" del escritorio (brutos de Fede tatuando y b-roll del reel del seminario)
# y las fotos de public/trabajos. Uso: bash scripts/montaje-cabecera.sh
set -euo pipefail
S=$(mktemp -d)
OUT="$(cd "$(dirname "$0")/.." && pwd)/public/cabecera"
T="$HOME/Desktop/Editor IA/Brutos/seminario/tatuando"
B="$HOME/Desktop/Editor IA/Trabajo/seminario/broll"
P=/Users/guillegas/Developer/seminarios_web/public/trabajos
FPS=30
mkdir -p "$S/seg"
cd "$S/seg"
rm -f *.mp4 lista_*.txt

ENC="-an -r $FPS -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p"

# vídeo: src inicio duración filtro_previo (para orientar en vertical 1080x1920) salida W H
video() { # $1 src $2 ss $3 dur $4 prefiltro $5 out $6 W $7 H
  ffmpeg -v error -y -ss "$2" -i "$1" -t "$3" -vf "$4,scale=$6:$7:force_original_aspect_ratio=increase,crop=$6:$7,fps=$FPS,setsar=1" $ENC "$5"
}

# foto con movimiento lento (zoom + desplazamiento vertical): src dur out W H dir(1=baja,-1=sube)
foto() {
  local W=$4 H=$5 d=$2
  # Trabajamos a 3x para que el movimiento sea suave y se reescala al final
  local BW=$((W*3)) BH=$((H*3))
  ffmpeg -v error -y -loop 1 -framerate $FPS -t "$d" -i "$1" -vf "scale=w=$((BW*115/100)):h=$((BH*115/100)):force_original_aspect_ratio=increase,crop=w=$BW:h=$BH:x='(iw-ow)/2':y='(ih-oh)*(0.5+$6*0.8*(t/$d-0.5))',scale=$W:$H,setsar=1" $ENC "$3"
}

hacer() { # $1 sufijo $2 W $3 H
  local W=$2 H=$3 s=$1
  video "$B/B5.mp4"            0.3 3.0 "null"        "01_$s.mp4" $W $H
  foto  "$P/trabajo-05.jpg"         2.4               "02_$s.mp4" $W $H 1
  video "$B/B2.mp4"            0.4 2.6 "null"        "03_$s.mp4" $W $H
  foto  "$P/trabajo-08.jpg"         2.6               "04_$s.mp4" $W $H 1
  video "$B/B3.mp4"            0.5 2.6 "null"        "05_$s.mp4" $W $H
  foto  "$P/trabajo-02.jpg"         2.4               "06_$s.mp4" $W $H -1
  video "$T/C0369.MP4"        24.0 2.6 "transpose=2" "07_$s.mp4" $W $H
  foto  "$P/trabajo-01.jpg"         2.4               "08_$s.mp4" $W $H 1
  video "$T/C0666.MP4"        11.0 2.6 "transpose=2" "09_$s.mp4" $W $H
  foto  "$P/trabajo-03.jpg"         2.4               "10_$s.mp4" $W $H -1
  for f in 0*_$s.mp4 10_$s.mp4; do echo "file '$f'" >> lista_$s.txt; done
}

hacer v 720 1280
hacer h 1280 720

for s in v h; do
  n=$([ $s = v ] && echo vertical || echo horizontal)
  ffmpeg -v error -y -f concat -safe 0 -i lista_$s.txt -an -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p -movflags +faststart "$OUT/montaje-$n.mp4"
  ffmpeg -v error -y -i "$OUT/montaje-$n.mp4" -frames:v 1 -q:v 4 "$OUT/montaje-$n.jpg"
done
ls -la "$OUT"
