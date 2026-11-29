# Daily "What if" video pipeline (reference implementation)

Used by the daily scheduled task. Files are the Moon episode; adapt per topic.

1. `pip install --break-system-packages kokoro-onnx soundfile`
   Download voice model into the work dir:
   - https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.int8.onnx (save as kokoro.onnx)
   - https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin (save as voices.bin)
2. `script.py` — SCENES list: hook, timeline cards, CTA. Total voiceover must reach 62-66 s (Creator Rewards needs 60 s+).
3. `python3 gen_tts.py` → vo.wav + timing.json (voice af_heart — warm female, chosen by the user; speed 1.0)
4. `render.py` — 1080x1920, 30 fps; write new scene_* drawing functions for each topic. Test: `python3 render.py test <times>`; render: `python3 render.py render 0 2 4 6 & python3 render.py render 1 3 5 7 & wait`
5. `python3 music.py` → mix.wav (original synth music + VO). Concat scenes, mux audio, loudnorm to -14 LUFS.
