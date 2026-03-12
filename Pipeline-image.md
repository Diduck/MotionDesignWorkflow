# Pipeline Génération d'Images Transparentes

**Modèle :** FLUX.1-schnell (FP16)  
**Détourage :** rembg (en mémoire)  
**GPU :** RTX 4070 (12 Go VRAM)

## Étapes



1. Charger le modèle une seule fois en VRAM (FP16, CUDA)
2. Générer l'image avec FLUX.1-schnell (4 steps d'inférence)
3. Suffixer chaque prompt avec `", on plain white background"`
4. Détourer en mémoire avec `rembg.remove()` sur l'objet PIL
5. Sauvegarder en PNG RGBA

## Contraintes

- **Résolution :** 1024×1024 max (~3-4s/image)
- **Batch :** garder le pipe chargé, boucler uniquement sur inférence + détourage
- **Deps :** `diffusers`, `torch`, `rembg`

## Perfs

- ~3.5s / image (génération + détourage)
- ~100 images en ~6 min
