# Crédits vidéo — CinéMatch

Tous les clips utilisés en arrière-plan de l'authentification sont des œuvres  
libres de droits, utilisables même dans un dépôt public.

---

## clip1.mp4 — Big Buck Bunny (extrait)

| Champ | Valeur |
|---|---|
| **Titre** | Big Buck Bunny |
| **Auteur** | Blender Foundation / Peach Open Movie Project |
| **Licence** | Creative Commons Attribution 3.0 (CC BY 3.0) |
| **Source** | https://www.bigbuckbunny.org/ |
| **Téléchargement** | https://download.blender.org/demo/movies/BBB/ |
| **Segment utilisé** | 00:01:00 → 00:01:15 (15 s, sans audio, redimensionné 720p) |

## clip2.mp4 — Sintel (extrait)

| Champ | Valeur |
|---|---|
| **Titre** | Sintel |
| **Auteur** | Blender Foundation / Durian Open Movie Project |
| **Licence** | Creative Commons Attribution 3.0 (CC BY 3.0) |
| **Source** | https://www.sintel.org/ |
| **Téléchargement** | https://download.blender.org/demo/movies/Sintel.2010.1080p.mkv (ou miroir archive.org) |
| **Segment utilisé** | 00:03:30 → 00:03:45 (15 s, sans audio, redimensionné 720p) |

## clip3.mp4 — Tears of Steel (extrait)

| Champ | Valeur |
|---|---|
| **Titre** | Tears of Steel |
| **Auteur** | Blender Foundation / Mango Open Movie Project |
| **Licence** | Creative Commons Attribution 3.0 (CC BY 3.0) |
| **Source** | https://mango.blender.org/ |
| **Téléchargement** | https://download.blender.org/demo/movies/ → `tears-of-steel_teaser.mp4.zip` |
| **Segment utilisé** | 00:00:00 → 00:00:15 (15 s, sans audio, redimensionné 720p) |

## clip4.mp4 — Elephants Dream (extrait)

| Champ | Valeur |
|---|---|
| **Titre** | Elephants Dream |
| **Auteur** | Blender Foundation / Orange Open Movie Project |
| **Licence** | Creative Commons Attribution 2.5 (CC BY 2.5) |
| **Source** | https://orange.blender.org/ |
| **Téléchargement** | https://download.blender.org/demo/movies/ → `elephantsdream_teaser.mp4.zip` |
| **Segment utilisé** | 00:00:00 → 00:00:15 (15 s, sans audio, redimensionné 720p) |

---

## Commandes ffmpeg pour préparer les clips

```bash
# clip1.mp4 — Big Buck Bunny (à adapter selon le fichier source téléchargé)
ffmpeg -i bbb_sunflower_1080p_30fps_normal.mp4 -ss 00:01:00 -t 15 -vf scale=-2:720 -an -c:v libx264 -crf 28 -preset veryfast clip1.mp4

# clip2.mp4 — Sintel
ffmpeg -i Sintel.2010.1080p.mkv -ss 00:03:30 -t 15 -vf scale=-2:720 -an -c:v libx264 -crf 28 -preset veryfast clip2.mp4

# clip3.mp4 — Tears of Steel
ffmpeg -i tears_of_steel.mp4 -ss 00:00:00 -t 15 -vf scale=-2:720 -an -c:v libx264 -crf 28 -preset veryfast clip3.mp4

# clip4.mp4 — Elephants Dream
ffmpeg -i elephants_dream.mp4 -ss 00:00:00 -t 15 -vf scale=-2:720 -an -c:v libx264 -crf 28 -preset veryfast clip4.mp4
```

> Les segments mentionnés sont indicatifs — choisissez les 15 secondes visuellement
> les plus "cinématographiques" (paysage, lumière dramatique, mouvement de caméra).

---

*Généré le 2026-11-28 — CinéMatch*
