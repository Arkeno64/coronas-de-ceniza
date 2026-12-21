# Copia la lógica del juego (entre /*LOGIC-START*/ y /*LOGIC-END*/ de index.html) a 3d/mapa/logic.js,
# así el mapa 3D genera el mismo mundo y entiende las mismas partidas guardadas que el juego.
import os
R = os.path.dirname(os.path.abspath(__file__)); s = open(R + '/../../index.html', encoding='utf-8').read()
i = s.index('/*LOGIC-START*/'); j = s.index('/*LOGIC-END*/') + len('/*LOGIC-END*/')
open(R + '/logic.js', 'w', encoding='utf-8').write(s[i:j]); print('logic.js', j - i)
