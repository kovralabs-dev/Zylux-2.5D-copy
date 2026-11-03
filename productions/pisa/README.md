# Torre di Pisa

Dalla radice del progetto, dopo aver installato le dipendenze, renderizzare il video muto e le copertine:

```sh
npx remotion render productions/pisa/Film.tsx Pisa productions/pisa/0_video_senza_audio.mp4 --muted --crf=19
npx remotion still productions/pisa/Film.tsx Cover1 productions/pisa/cover-a.jpg
npx remotion still productions/pisa/Film.tsx Cover2 productions/pisa/cover-b.jpg
```

Per ricostruire il mix, copiare il WAV originale da 82,556 secondi in `productions/pisa/voice.wav`. Eseguire `python score.py` e poi `sh master.sh` da quella cartella con NumPy, SciPy, FFmpeg e zip installati.
