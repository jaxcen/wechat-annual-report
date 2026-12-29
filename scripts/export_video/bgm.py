#!/usr/bin/env python3
"""
WeChat Annual Report — Generative Stereo Ambient BGM Renderer
Synthesizes a warm Rhodes / music-box stereo WAV matching the recorded video duration.
Requires: numpy (`pip install numpy`)
"""
import math
import sys
import wave
import numpy as np

if len(sys.argv) < 3:
    raise SystemExit("Usage: python3 bgm.py <duration_seconds> <out.wav>")

dur = float(sys.argv[1])
out_wav = sys.argv[2]
sr = 44100
n = int((dur + 0.4) * sr)
L = np.zeros(n, dtype=np.float64)
R = np.zeros(n, dtype=np.float64)

chords = [
    [261.63, 329.63, 392.00, 493.88, 587.33],
    [220.00, 261.63, 329.63, 392.00, 493.88],
    [174.61, 220.00, 261.63, 329.63, 392.00],
    [196.00, 246.94, 293.66, 392.00, 440.00],
]
melody = [
    523.25, 659.25, 587.33, 493.88, 523.25, 783.99, 659.25, 587.33,
    440.00, 523.25, 587.33, 659.25, 392.00, 493.88, 587.33, 523.25,
]


def add_note(start_s, freq, note_dur, amp, pan=0.0):
    i0 = int(start_s * sr)
    cnt = int(note_dur * sr)
    if i0 >= n or cnt <= 0:
        return
    i1 = min(n, i0 + cnt)
    t = np.arange(i1 - i0) / sr
    att = np.minimum(1.0, t / 0.06)
    dec = np.exp(-t * (2.6 / note_dur))
    env = att * dec
    sig = (
        np.sin(2 * np.pi * freq * t)
        + 0.16 * np.sin(2 * np.pi * freq * 2 * t)
        + 0.04 * np.sin(2 * np.pi * freq * 3 * t)
    ) * env * amp
    gl = math.cos((pan + 1) * math.pi / 4)
    gr = math.sin((pan + 1) * math.pi / 4)
    L[i0:i1] += sig * gl
    R[i0:i1] += sig * gr


step = 0
t_cur = 0.2
beat_dt = 0.92
while t_cur < dur - 0.8:
    bar = (step // 4) % len(chords)
    beat = step % 4
    ch = chords[bar]
    if beat == 0:
        for k, f in enumerate(ch[:4]):
            add_note(t_cur + k * 0.05, f * 0.5, 4.0, 0.075, pan=(k - 1.5) * 0.25)
    arp = ch[(beat + bar) % len(ch)]
    add_note(t_cur, arp, 2.0, 0.09, pan=math.sin(step * 0.7) * 0.35)
    if beat in (2, 3):
        m = melody[step % len(melody)]
        add_note(t_cur + 0.24, m, 1.7, 0.065, pan=-math.sin(step * 0.7) * 0.35)
    t_cur += beat_dt
    step += 1

fade_in = min(n, int(1.5 * sr))
fade_out = min(n, int(3.0 * sr))
L[:fade_in] *= np.linspace(0, 1, fade_in)
R[:fade_in] *= np.linspace(0, 1, fade_in)
L[-fade_out:] *= np.linspace(1, 0, fade_out)
R[-fade_out:] *= np.linspace(1, 0, fade_out)

peak = max(np.max(np.abs(L)), np.max(np.abs(R)), 1e-6)
scale = 0.78 / peak
L = np.clip(L * scale, -1, 1)
R = np.clip(R * scale, -1, 1)

pcm = np.empty(n * 2, dtype=np.int16)
pcm[0::2] = (L * 32767).astype(np.int16)
pcm[1::2] = (R * 32767).astype(np.int16)

with wave.open(out_wav, "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(sr)
    wf.writeframes(pcm.tobytes())
print("BGM rendered:", out_wav, f"{dur:.2f}s")
