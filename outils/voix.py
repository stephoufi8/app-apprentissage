"""Enregistre la voix d'une leçon.

Usage : python outils/voix.py LECON VOIX.onnx
Il faut piper-tts, ffmpeg et node.
"""
import json, subprocess, sys, tempfile, wave
from pathlib import Path
from piper import PiperVoice, SynthesisConfig

lecon, modele = sys.argv[1:3]
racine = Path(__file__).resolve().parent.parent
module = (racine / "lecons" / f"{lecon}.js").as_uri()
textes = json.loads(subprocess.check_output(["node", "--input-type=module", "-e", f"""
const {{ default: l }} = await import({json.dumps(module)});
console.log(JSON.stringify(l.ecrans.map((e) => {{
  let t = e.dit ?? (e.nom ? `${{e.nom}}. ${{e.annee}}, ${{e.architecte}}. ${{e.texte}}` : e.texte);
  for (const [nom, son] of Object.entries(l.prononciation ?? {{}})) t = t.replaceAll(nom, son);
  return t;
}})))"""]))

voix = PiperVoice.load(modele)
sortie = racine / "audio" / lecon
sortie.mkdir(parents=True, exist_ok=True)
for i, texte in enumerate(textes, 1):
    with tempfile.NamedTemporaryFile(suffix=".wav") as f:
        with wave.open(f.name, "wb") as w:
            voix.synthesize_wav(texte.replace("’", "'"), w, syn_config=SynthesisConfig(length_scale=1.08))
        cible = sortie / f"{i}.mp3"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f.name, "-af", "loudnorm=I=-17:TP=-1.5", "-ar", "24000", "-ac", "1", "-b:a", "56k", cible], check=True)
