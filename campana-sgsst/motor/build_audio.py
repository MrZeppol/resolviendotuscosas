#!/usr/bin/env python3
"""
Motor de audio de la campaña SG-SST JM.
Uso:  python3 motor/build_audio.py 04_escenas/EP01
 1. Genera las voces (Kokoro TTS, local y gratuito) de cada línea del episodio.json
 2. Calcula la línea de tiempo (timeline.json) a partir de la duración real de cada voz
 3. Calcula la envolvente de cada voz (para la animación de boca / lip-sync)
 4. Genera música de fondo y efectos de sonido procedurales (sin licencias de terceros)
 5. Mezcla todo (con "ducking" de la música bajo los diálogos) y escribe subtítulos .srt
"""
import json, os, sys, math, wave
import numpy as np

SR = 24000
FPS = 25
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS = os.environ.get("KOKORO_DIR", os.path.join(ROOT, "motor", "modelos"))


def load_tts():
    from kokoro_onnx import Kokoro
    return Kokoro(os.path.join(MODELS, "kokoro-v1.0.onnx"), os.path.join(MODELS, "voices-v1.0.bin"))


def write_wav(path, x, sr=SR):
    x = np.clip(x, -1, 1)
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def read_wav_mono(path):
    with wave.open(path, "rb") as w:
        n = w.getnframes(); ch = w.getnchannels()
        d = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32767
    return d.reshape(-1, ch).mean(1)


def trim_silence(x, thr=0.01, pad=0.05):
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0:
        return x
    a = max(0, idx[0] - int(pad * SR)); b = min(len(x), idx[-1] + int(pad * SR))
    return x[a:b]


def envelope(x):
    hop = SR // FPS
    n = int(math.ceil(len(x) / hop))
    e = np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop] ** 2) + 1e-12) for i in range(n)])
    if e.max() > 0:
        e = e / np.percentile(e, 95)
    return np.clip(e, 0, 1).round(3).tolist()


def srt_time(t):
    h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)):03d}"


def split_caption(text, maxlen=84):
    """Divide líneas largas en bloques de subtítulo de máx. ~2 renglones."""
    import re
    parts = re.split(r"(?<=[\.\!\?:])\s+", text)
    out, cur = [], ""
    for p in parts:
        if len(cur) + len(p) + 1 <= maxlen:
            cur = (cur + " " + p).strip()
        else:
            if cur: out.append(cur)
            cur = p
    if cur: out.append(cur)
    final = []
    for c in out:
        if len(c) > maxlen:
            mid = c.rfind(",", 0, len(c) // 2 + 15)
            if mid < 20: mid = c.rfind(" ", 0, len(c) // 2 + 5)
            final += [c[:mid + 1].strip(), c[mid + 1:].strip()]
        else:
            final.append(c)
    return final


# ---------------- Síntesis procedural (música y efectos) ----------------
rng = np.random.default_rng(7)

def t_arr(d):
    return np.arange(int(d * SR)) / SR

def adsr(n, a=0.01, r=0.2):
    e = np.ones(n); na = max(1, int(a * SR)); nr = max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr)
    return e

def lowpass(x, alpha):
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)):
        acc += alpha * (x[i] - acc); y[i] = acc
    return y

def lp_fast(x, k):
    """Paso bajo rápido por media móvil (k muestras)."""
    k = max(1, int(k)); c = np.cumsum(np.insert(x, 0, 0))
    y = (c[k:] - c[:-k]) / k
    return np.concatenate([y, np.full(k - 1, y[-1])])

def note(f, d, kind="pad"):
    t = t_arr(d)
    if kind == "pad":
        s = sum(np.sin(2 * np.pi * f * m * t + rng.random()) / (i + 1) for i, m in enumerate([1, 1.003, 0.997, 2, 3]))
        return s * adsr(len(t), 0.6, 0.8) * 0.18
    if kind == "pluck":
        s = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t) + 0.15 * np.sin(6 * np.pi * f * t)
        return s * np.exp(-t * 5) * 0.25
    if kind == "bass":
        return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * adsr(len(t), 0.02, 0.3) * 0.3

def midi(n):
    return 440 * 2 ** ((n - 69) / 12)

def music(duration, mood_spans):
    """Cama musical suave: progresión I-V-vi-IV en Do, 96 BPM, con variación tensa en 'alto'."""
    out = np.zeros(int(duration * SR) + 6 * SR)
    beat = 60 / 96; bar = beat * 4
    prog = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]   # C G Am F
    tense = [[57, 60, 63], [56, 59, 62]]                                # Am(b5) / G#dim — tensión
    nb = int(duration / bar) + 1
    for b in range(nb):
        t0 = b * bar
        mood = "normal"
        for (a, z, m) in mood_spans:
            if a <= t0 < z: mood = m
        ch = (tense[b % 2] if mood == "tenso" else prog[b % 4])
        i0 = int(t0 * SR)
        pad = sum(note(midi(n - 12), bar + 0.8, "pad") for n in ch)
        out[i0:i0 + len(pad)] += pad[: len(out) - i0]
        bass = note(midi(ch[0] - 24), bar * 0.95, "bass")
        out[i0:i0 + len(bass)] += bass[: len(out) - i0]
        if mood != "silencio":
            pat = [0, 2, 1, 2, 0, 2, 1, 2] if mood == "normal" else [0, 1, 0, 1]
            step = bar / len(pat)
            for k, idx in enumerate(pat):
                p = note(midi(ch[idx] + 12), 0.6, "pluck") * (0.8 if k % 2 else 1)
                j = int((t0 + k * step) * SR)
                out[j:j + len(p)] += p[: len(out) - j]
    for (a, z, m) in mood_spans:
        if m == "silencio":
            out[int(a * SR):int(z * SR)] *= 0.15
    return out[: int(duration * SR)] * 0.6

def sfx(name):
    if name == "whoosh":
        d = 0.9; n = rng.standard_normal(int(d * SR)); t = t_arr(d)
        env = np.sin(np.pi * t / d) ** 2
        return lp_fast(n, 6) * env * 0.5
    if name == "golpe_alto":   # impacto + "freeze"
        d = 1.2; t = t_arr(d)
        boom = np.sin(2 * np.pi * (60 * np.exp(-t * 3)) * t) * np.exp(-t * 4)
        hit = lp_fast(rng.standard_normal(len(t)), 3) * np.exp(-t * 18)
        return (boom * 0.9 + hit * 0.6)
    if name == "zumbido":      # zumbido eléctrico 60 Hz con chisporroteo
        d = 1.4; t = t_arr(d)
        hum = np.sign(np.sin(2 * np.pi * 60 * t)) * 0.12 + np.sin(2 * np.pi * 180 * t) * 0.08
        crack = (rng.random(len(t)) > 0.9985) * rng.standard_normal(len(t)) * 2
        crack = lp_fast(crack, 2)
        return (hum + crack * 0.5) * adsr(len(t), 0.05, 0.3)
    if name == "ding":
        d = 0.8; t = t_arr(d)
        return (np.sin(2 * np.pi * 1318 * t) + 0.5 * np.sin(2 * np.pi * 1975 * t)) * np.exp(-t * 6) * 0.25
    if name == "click":
        d = 0.12; t = t_arr(d)
        return lp_fast(rng.standard_normal(len(t)), 2) * np.exp(-t * 60) * 0.9
    if name == "candado":
        a = sfx("click"); b = sfx("click") * 0.7
        return np.concatenate([a, np.zeros(int(0.09 * SR)), b])
    if name == "motor":        # hidrolavadora encendiendo
        d = 1.6; t = t_arr(d)
        f = 90 + 40 * np.minimum(1, t / 0.4)
        s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.15
        return lp_fast(s + rng.standard_normal(len(t)) * 0.05, 4) * adsr(len(t), 0.05, 0.25)
    if name == "agua":         # chorro de hidrolavadora
        d = 4.0; t = t_arr(d)
        n = rng.standard_normal(len(t))
        hiss = n - lp_fast(n, 12)
        return hiss * 0.35 * adsr(len(t), 0.15, 0.6) * (0.85 + 0.15 * np.sin(2 * np.pi * 3 * t))
    if name == "pasos":
        out = np.zeros(int(2.4 * SR))
        for k in range(6):
            s = lp_fast(rng.standard_normal(int(0.08 * SR)), 5) * np.exp(-t_arr(0.08) * 40) * 0.5
            j = int(k * 0.4 * SR); out[j:j + len(s)] += s
        return out
    if name == "pop":
        d = 0.18; t = t_arr(d)
        return np.sin(2 * np.pi * (500 + 900 * t / d) * t) * np.exp(-t * 25) * 0.25
    if name == "swell":
        d = 3.0; t = t_arr(d)
        s = sum(np.sin(2 * np.pi * midi(n) * t) for n in [60, 64, 67, 72]) / 4
        return s * (t / d) ** 2 * np.exp(-np.maximum(0, t - d + 0.3) * 8) * 0.35
    raise KeyError(name)


def main(ep_dir):
    ep_dir = os.path.abspath(ep_dir)
    ep = json.load(open(os.path.join(ep_dir, "episodio.json"), encoding="utf-8"))
    eid = ep["id"]
    vdir = os.path.join(ROOT, "05_audio", "voces", eid); os.makedirs(vdir, exist_ok=True)
    tts = None
    t = 0.0; lines = []
    for ln in ep["lineas"]:
        vcfg = ep["voces"][ln["personaje"]]
        path = os.path.join(vdir, f"{eid}_{ln['id']}_{ln['personaje']}.wav")
        if not os.path.exists(path) or os.environ.get("REGEN"):
            tts = tts or load_tts()
            s, sr = tts.create(ln.get("tts", ln["texto"]), voice=vcfg["voz"], speed=vcfg["velocidad"], lang="es")
            s = trim_silence(np.asarray(s, dtype=np.float32))
            s = s / (np.abs(s).max() + 1e-9) * 0.85
            write_wav(path, s, sr)
            tono = vcfg.get("tono", 1.0)
            if abs(tono - 1.0) > 1e-3:   # cambio de tono (voz más grave/aguda) sin cambiar la duración
                import subprocess
                tmp = path + ".tmp.wav"
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", path, "-af",
                                f"asetrate={SR}*{tono},aresample={SR},atempo={1/tono:.5f}", "-ac", "2", tmp], check=True)
                os.replace(tmp, path)
        x = read_wav_mono(path)
        t += ln.get("pausa_antes", ep.get("pausa_entre_lineas", 0.35))
        dur = len(x) / SR
        lines.append({**ln, "start": round(t, 3), "end": round(t + dur, 3), "dur": round(dur, 3),
                      "wav": os.path.relpath(path, ROOT), "env": envelope(x)})
        t += dur
    total = round(t + ep.get("cola_final", 3.0), 3)

    # Marcadores de escena: inicio = primera línea de la escena
    scenes = {}
    for ln in lines:
        scenes.setdefault(ln["escena"], {"start": ln["start"], "end": ln["end"]})
        scenes[ln["escena"]]["end"] = ln["end"]
    timeline = {"id": eid, "titulo": ep["titulo"], "fps": FPS, "duracion": total,
                "lineas": lines, "escenas": scenes}
    json.dump(timeline, open(os.path.join(ep_dir, "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    # Subtítulos SRT (bloques repartidos proporcionalmente a la longitud del texto)
    srt = []; k = 1
    for ln in lines:
        chunks = split_caption(ln["texto"])
        tot = sum(len(c) for c in chunks); a = ln["start"]
        for c in chunks:
            b = a + ln["dur"] * len(c) / tot
            nombre = ep["voces"].get(ln["personaje"], {}).get("nombre", ln["personaje"].title())
            who = "" if ln["personaje"] == "NARRADORA" else f"{nombre}: "
            srt.append(f"{k}\n{srt_time(a)} --> {srt_time(b)}\n{who}{c}\n"); k += 1; a = b
    out_dir = os.path.join(ROOT, "07_videos_finales"); os.makedirs(out_dir, exist_ok=True)
    srt_path = os.path.join(out_dir, f"{eid}_subtitulos_es.srt")
    open(srt_path, "w", encoding="utf-8").write("\n".join(srt))
    # Versión para el render (bloques con tiempos)
    caps = []
    for ln in lines:
        chunks = split_caption(ln["texto"]); tot = sum(len(c) for c in chunks); a = ln["start"]
        for c in chunks:
            b = a + ln["dur"] * len(c) / tot
            caps.append({"a": round(a, 3), "b": round(b, 3), "who": ln["personaje"], "txt": c}); a = b
    timeline["subtitulos"] = caps
    json.dump(timeline, open(os.path.join(ep_dir, "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    # ---------- Mezcla ----------
    L = {ln["id"]: ln for ln in lines}
    N = int(total * SR)
    voice = np.zeros(N)
    for ln in lines:
        x = read_wav_mono(os.path.join(ROOT, ln["wav"])); i = int(ln["start"] * SR)
        voice[i:i + len(x)] += x[: N - i]
    S = timeline["escenas"]

    def ref(r):
        """Momento del episodio: {"linea": id, "frac": 0..1, "offset": s} o {"escena": nombre, "borde": "start|end", "offset": s}."""
        if "linea" in r:
            ln = L[r["linea"]]; base = ln["start"] + ln["dur"] * r.get("frac", 0)
        elif "escena" in r:
            base = S[r["escena"]][r.get("borde", "start")]
        else:
            base = r.get("t", 0)
        return base + r.get("offset", 0)

    if "musica" in ep:
        mood = [(ref(m["desde"]), ref(m["hasta"]), m["modo"]) for m in ep["musica"]]
    else:
        mood = [(S["alto"]["start"] - 0.2, S["alto"]["start"] + 1.6, "silencio"),
                (S["alto"]["start"] + 1.6, S["controles"]["start"] - 0.3, "tenso")]
    mus = music(total, mood)
    # ducking: baja la música cuando hay voz
    venv = lp_fast(np.abs(voice), int(0.25 * SR))
    duck = 1 - 0.72 * np.clip(venv / 0.08, 0, 1)
    mus *= duck
    fade = np.ones(N); fl = int(2.5 * SR); fade[-fl:] = np.linspace(1, 0, fl)
    mus *= fade
    fx = np.zeros(N)
    def put(name, at, gain=1.0):
        s = sfx(name) * gain; i = int(max(0, at) * SR)
        fx[i:i + len(s)] += s[: N - i]
    sc = S
    if "efectos" in ep:
        put("whoosh", 0.2); put("swell", 0.0, 0.6)
        for e in ep["efectos"]:
            put(e["sfx"], ref(e), e.get("gain", 1.0))
        cierre = [ln for ln in lines if ln["personaje"] == "NARRADORA"][-1]
        put("whoosh", cierre["start"] - 1.0, 0.7); put("swell", total - 3.5, 0.7)
    else:
        efectos_ep01(put, L, sc, total)
    mix = voice * 1.0 + mus * 0.55 + fx * 0.55
    mix = mix / max(1.0, np.abs(mix).max() / 0.95)
    adir = os.path.join(ROOT, "05_audio");
    for d in ("musica", "sfx"): os.makedirs(os.path.join(adir, d), exist_ok=True)
    write_wav(os.path.join(adir, "musica", f"{eid}_musica.wav"), mus * 0.55)
    write_wav(os.path.join(adir, "sfx", f"{eid}_efectos.wav"), fx * 0.55)
    write_wav(os.path.join(adir, f"{eid}_mezcla_final.wav"), mix)
    print(f"OK {eid}: duración {total:.2f}s, {len(lines)} líneas")
    for ln in lines:
        print(f"  {ln['id']:3} {ln['personaje']:9} {ln['start']:6.2f}-{ln['end']:6.2f}")


def efectos_ep01(put, L, sc, total):
    """Efectos del EP01 (antes de que los efectos se definieran en el episodio.json)."""
    put("whoosh", 0.2); put("swell", 0.0, 0.6)
    put("whoosh", sc["llegada"]["start"] - 2.4, 0.7)
    put("pasos", sc["llegada"]["start"] - 2.2, 0.8)
    put("click", L["Y1"]["start"] - 1.9, 0.9)          # conecta la extensión
    put("motor", L["Y1"]["start"] - 1.6, 0.9)          # enciende la hidrolavadora
    put("golpe_alto", L["Y1"]["start"] - 0.15, 0.9)
    put("zumbido", L["Y2"]["start"] + 0.6, 0.9)
    put("pop", L["Y3"]["start"] + 0.2); put("pop", L["Y3"]["start"] + L["Y3"]["dur"] * 0.55)
    put("pop", L["W3"]["start"] + 0.4)
    # controles: ding por cada ítem de la lista (mismos tiempos que el render)
    for frac in [0.12, 0.55, 0.70, 0.88]:
        put("ding", L["Y4"]["start"] + L["Y4"]["dur"] * frac, 0.8)
    put("click", L["Y4"]["start"] + L["Y4"]["dur"] * 0.55, 0.9)
    put("candado", L["Y4"]["start"] + L["Y4"]["dur"] * 0.71, 1.0)
    for frac in [0.1, 0.45, 0.78]:
        put("ding", L["Y5"]["start"] + L["Y5"]["dur"] * frac, 0.8)
    for k in range(6):
        put("pop", L["W4"]["start"] + 0.5 + k * (L["W4"]["dur"] - 0.8) / 6, 0.9)
    put("motor", sc["correccion"]["start"] - 1.5, 0.6)
    put("agua", sc["correccion"]["start"] - 1.0, 0.9)
    put("agua", sc["correccion"]["start"] + 2.6, 0.7)
    put("whoosh", L["N2"]["start"] - 1.0, 0.7); put("swell", total - 3.5, 0.7)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "04_escenas", "EP01"))
