"""Seasonal background music, synthesised from public-domain melodies (no samples, no licensed audio).
usage: python3 music.py <tune> <seconds> <out.wav>   tunes: jingle, wish, auld"""
import sys, numpy as np
SR = 44100
# (midi note, beats); 0 = rest
TUNES = {
 "jingle": (132, [(76,1),(76,1),(76,2),(76,1),(76,1),(76,2),(76,1),(79,1),(72,1.5),(74,.5),(76,4),
                  (77,1),(77,1),(77,1.5),(77,.5),(77,1),(76,1),(76,1),(76,.5),(76,.5),(76,1),(74,1),(74,1),(76,1),(74,2),(79,2),
                  (76,1),(76,1),(76,2),(76,1),(76,1),(76,2),(76,1),(79,1),(72,1.5),(74,.5),(76,4),
                  (77,1),(77,1),(77,1.5),(77,.5),(77,1),(76,1),(76,1),(76,.5),(76,.5),(79,1),(79,1),(77,1),(74,1),(72,4)]),
 "wish": (112, [(67,1),(72,1),(72,.5),(74,.5),(72,.5),(71,.5),(69,1),(69,1),(69,1),(74,1),(74,.5),(76,.5),(74,.5),(72,.5),
                (71,1),(67,1),(67,1),(76,1),(76,.5),(77,.5),(76,.5),(74,.5),(72,1),(69,1),(67,.5),(67,.5),(69,1),(74,1),(71,1),(72,3)]),
 "auld": (84, [(67,1),(72,1.5),(72,.5),(72,1),(76,1),(74,1.5),(72,.5),(74,1),(76,.5),(74,.5),(72,1.5),(72,.5),(76,1),(79,1),(81,3),
               (81,1),(79,1.5),(76,.5),(76,1),(72,1),(74,1.5),(72,.5),(74,1),(76,.5),(74,.5),(72,1.5),(69,.5),(69,1),(67,1),(72,3),(0,1)]),
}
def bell(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    s = (np.sin(2*np.pi*f*t) + .35*np.sin(2*np.pi*2*f*t)*np.exp(-6*t) + .12*np.sin(2*np.pi*3.01*f*t)*np.exp(-9*t))
    return s * np.exp(-2.2*t) * np.minimum(1, t*400)
def render(tune, secs):
    bpm, notes = TUNES[tune]; beat = 60 / bpm
    out = np.zeros(int((secs + 3) * SR)); t = 0.0
    while t < secs:
        for m, b in notes:
            if t >= secs: break
            if m:
                f = 440 * 2 ** ((m - 69) / 12); i = int(t * SR); s = bell(f, 1.6)
                out[i:i+len(s)] += .5 * s[:len(out)-i]
                lo = bell(f / 4, 1.2) * .22; out[i:i+len(lo)] += lo[:len(out)-i]
            t += b * beat
        t += beat
    out = out[:int(secs * SR)]
    fade = int(1.2 * SR); out[-fade:] *= np.linspace(1, 0, fade); out[:int(.3*SR)] *= np.linspace(0, 1, int(.3*SR))
    return out / max(1e-6, np.abs(out).max()) * .8
if __name__ == "__main__":
    a = render(sys.argv[1], float(sys.argv[2]))
    import wave
    with wave.open(sys.argv[3], "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a * 32767).astype("<i2").tobytes())
