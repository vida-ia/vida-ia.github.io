# 176: ¿Sigue compensando mezclarse si las crías nacen lejos?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Con parásitos de barrio hay dos formas de evitar el final: mezclarse (172) y que las crías nazcan lejos de su madre (174). **Si la familia ya está separada, ¿sigue ganando quien se mezcla, o una defensa hace innecesaria la otra?**

Algo así ya pasó en esta serie: disfrazarse con instrucciones de relleno no compensa si ya te mezclas (117).

## Diseño

150 mundos nuevos (semillas 176001 a 176150), con parásitos de barrio como en el 172. **Dos mitades idénticas** comparten mundo, y cada programa empieza una vez en cada una:

- **Se mezclan** en 3 de cada 10 crías, con cualquiera del mundo.
- **No se mezclan nunca.**

Las crías tienen la costumbre de su madre. Dos tipos de partida, de 8.000 ticks y dos de cada uno:

- **Al lado:** todas las crías nacen junto a su madre.
- **Lejos:** todas nacen en una casilla libre al azar.

**La medida** es qué parte de los vivos es de la mitad que se mezcla al final, de media en las partidas donde queda alguien. Si diera igual, sería la mitad.

## Qué he visto antes de lanzar

**Un ensayo de 30 mundos** (176901 a 176930), que no se usa. Parte de los vivos que se mezcla:

| Ticks | 500 | 1.000 | 3.000 | 8.000 |
|---|---|---|---|---|
| Al lado | 67 % | 85 % | 94 % | **99,8 %** |
| Lejos | 63 % | 82 % | 91 % | **90 %** |

Se extinguieron 2 de las 60 partidas en que nacen al lado, y ninguna de las otras 60.

## Criterio

**Validez:** hacen falta 120 mundos con alguien vivo al final en al menos una partida de cada tipo. Contaré las extinciones de cada tipo, por si se concentran en uno. **Control positivo:** naciendo al lado, los que se mezclan acaban siendo más de la mitad, con p < 0,05.

Dos pruebas principales al final de las partidas, bilaterales, sobre la media de los mundos, cambiando signos al azar. Umbral p < 0,025 cada una:

1. **Naciendo lejos, ¿sigue compensando mezclarse?** **Predigo** que sí: son más de la mitad.
2. **¿Compensa menos que naciendo al lado?** **Predigo** que sí.

**Potencia:** más del 99 % para las dos con efectos como los del ensayo. Si el segundo fuera la mitad, alrededor de un 75 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Las dos defensas se suman: separarse le quita algo de ventaja a mezclarse, pero no la hace innecesaria |
| Sí | No | Mezclarse compensa, y no veo que separarse cambie nada |
| No | Sí | Si la familia ya está separada, mezclarse sobra |
| No | No | Contradictorio con el control: habría que revisar |

## Límites conocidos

- No hay partidas sin parásitos, así que no sé cuánto de la ventaja es por ellos en cada tipo.
- A los 8.000 ticks la mitad que se mezcla está ya cerca del máximo, y eso encoge la diferencia entre los dos tipos.
- Naciendo lejos, al final de cada partida del ensayo solo quedaba una de las dos mitades. Ahí la medida cuenta quién se queda con el mundo, no por cuánto.
- Una sola dosis de mezcla, 3 de cada 10 crías.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 176001 176150 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/176-separarse-y-mezclarse/run.ts
node experiments/176-separarse-y-mezclarse/analyze.ts
```
