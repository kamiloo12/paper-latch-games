import sys, wave, math, random, struct
out, dur = sys.argv[1], float(sys.argv[2]); SR = 44100; N = int(dur * SR); buf = [0.0] * N; rnd = random.Random(3)
n = int(.34 * SR); lp = 0.0
for j in range(min(n, N)):
    x = rnd.uniform(-1, 1); a = 0.08 + 0.5 * (j / n); lp += a * (x - lp); buf[j] = 0.45 * lp * math.sin(math.pi * j / n) ** 1.6
with wave.open(out, "w") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(b"".join(struct.pack("<h", int(s * 32767)) for s in buf))
