# 120: ¿Se alargan los programas con parásitos más flojos?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Desde el 111 repito el mismo límite: uso siempre unos parásitos muy agresivos, con una configuración que elegí entre 12. ¿Se alargan los programas también con otros más flojos, o esta historia solo vale para un caso extremo?

## Diseño

300 mundos nuevos (semillas 120001 a 120300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. Con esos programas siembro **cuatro mundos** iguales de 20.000 ticks, con mutación. Uno no tiene parásitos y los otros llevan las tres fuerzas del 110:

| Parásitos | Mueren sin entrar en nadie, por tick | Crías por víctima |
|---|---|---|
| Flojos | 2 de cada 100 | 3 |
| Intermedios | 5 de cada 1.000 | 3 |
| Agresivos, los de siempre | 5 de cada 1.000 | 20 |

En lo demás son los del 112: alinean los programas antes de comparar. Al final mido la longitud.

## Qué he visto antes de lanzar

30 mundos de ensayo (120901 a 120930), que no se usan:

| Mediana | Sin parásitos | Flojos | Intermedios | Agresivos |
|---|---|---|---|---|
| Instrucciones por programa | 18,1 | 18,1 | 19,3 | **30,3** |
| Muertes por parásitos | | 315 | 6.021 | 48.190 |
| Parásitos vivos al final | | 3 | 96 | 8.828 |
| Mundos donde crecen 3 instrucciones o más | | 2 | 6 | 28 |

Con los intermedios son más largos que sin parásitos en 23 de 30. Con los agresivos, más que con los intermedios en 30 de 30.

## Criterio

**Validez:** hacen falta 240 mundos con las cuatro poblaciones vivas al final. **Control positivo:** con los agresivos se alargan, como en el 111, el 112, el 115 y el 116, con p < 0,05.

Tres pruebas principales sobre los mundos, umbral p < 0,0167 cada una:

1. **¿Se alargan con los intermedios?** Mundos en que acaban más largos que sin parásitos. Binomial y bilateral. **Predigo** que la mayoría.
2. **¿Menos que con los agresivos?** Mundos en que acaban más largos con los agresivos que con los intermedios. Binomial y bilateral. **Predigo** que la mayoría.
3. **¿Casi nada con los flojos?** Mundos en que crecen 3 instrucciones o más respecto a no tener parásitos. **Predigo** que son menos de uno de cada cuatro. Binomial, de un lado, contra 25 de cada 100.

**Potencia:** en las dos primeras, 93 % con 270 mundos si la proporción real es de 62 de cada 100. En la tercera, por encima del 95 % si la proporción real es de 15 de cada 100.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Sí | Sí | Sí | Cuanto más aprietan, más se alargan. El efecto grande necesita parásitos agresivos |
| No se ve | Sí | Sí | Solo veo que se alarguen con los agresivos |
| Sí | No se ve | Cualquiera | Bastan parásitos intermedios para el efecto grande |

**Secundarias, sin umbral:** flojos contra ninguno, intermedios contra flojos, en cuántos mundos crecen 3 o más con cada fuerza, muertes y parásitos vivos al final.

## Límites conocidos

- Las tres fuerzas las elegí yo en el 110. No sé a cuál se parecen los parásitos de verdad.
- **Los flojos casi se extinguen.** Que no alarguen a los programas puede ser solo que apenas hay.
- 20.000 ticks. Con parásitos intermedios, el cambio podría ser igual de grande, pero más lento.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 120001 120300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/120-parasitos-mas-flojos/run.ts
node experiments/120-parasitos-mas-flojos/analyze.ts
```
