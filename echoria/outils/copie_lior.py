# Refait modeles/lior.js à partir de modeles/lior.glb. À lancer depuis echoria/ après chaque export.
import base64
b = base64.b64encode(open('modeles/lior.glb', 'rb').read()).decode()
open('modeles/lior.js', 'w').write("// Copie de lior.glb pour les hébergements qui ne servent pas les .glb (faite par outils/copie_lior.py)\nexport default '" + b + "';\n")
