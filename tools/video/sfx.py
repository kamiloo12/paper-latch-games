import json, sys, wave, math, random, struct
ev = json.load(open(sys.argv[1])); out = sys.argv[2]
t_start = dict(ev)["start"] - 0.1; t_end = [t for k, t in ev if k == "end"][0]
SR = 44100; N = int((t_end - t_start) * SR) + SR // 2; buf = [0.0] * N
rnd = random.Random(1)
def add(t, samples):
    i0 = int((t - t_start) * SR)
    for j, s in enumerate(samples):
        if 0 <= i0 + j < N: buf[i0 + j] += s
def whoosh():
    n = int(.34 * SR); out = []; lp = 0.0; hp_prev = 0.0; x_prev = 0.0
    for j in range(n):
        x = rnd.uniform(-1, 1); a = 0.08 + 0.5 * (j / n)        # sweeping low-pass
        lp += a * (x - lp); y = lp - hp_prev * 0.0
        env = math.sin(math.pi * j / n) ** 1.6
        out.append(0.42 * y * env)
    return out
def tone(f, d, amp, decay=8):
    n = int(d * SR); return [amp * math.sin(2 * math.pi * f * j / SR) * math.exp(-decay * j / n) for j in range(n)]
def tick(): return [s + 0.15 * rnd.uniform(-1, 1) * math.exp(-60 * j / 1500) for j, s in enumerate(tone(2400, .035, .35, 12))]
def chime(): return tone(1047, .16, .38, 4) + tone(1568, .5, .38, 5)
def ding(): return [a + b for a, b in zip(tone(784, .9, .25, 4), tone(1175, .9, .18, 4))]
for k, t in ev:
    if k == "whoosh": add(t, whoosh())
    elif k == "tick": add(t, tick())
    elif k == "chime": add(t, chime())
    elif k == "ding": add(t, ding())
peak = max(1e-6, max(abs(s) for s in buf)); g = min(1.0, 0.9 / peak)
with wave.open(out, "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, s * g)) * 32767)) for s in buf))
print(round(t_start, 3), round(t_end - t_start, 3))
