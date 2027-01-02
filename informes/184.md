# 184: Si pueden elegir defensa, ¿con cuál se quedan?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Contra los parásitos de barrio hay dos defensas que sirven para lo mismo: mandar lejos a las crías (179) y tener un programa largo (182 y 183). Hasta ahora la longitud la ponía yo y no podía cambiar. **Si pueden cambiar las dos solas, ¿con cuál se quedan?**

Las dos cuestan. De las crías que van lejos se pierde el 40 %, y cada instrucción encarece criar.

## Diseño

150 mundos nuevos (semillas 184001 a 184150), como en el 179: nadie se mezcla nunca, y la costumbre de mandar lejos empieza repartida de 0 a 10 crías de cada 10 y cambia sola. Los mismos programas juegan cuatro partidas de 20.000 ticks:

- **Longitud fija:** con parásitos. Las crías miden siempre lo que su madre.
- **Longitud libre:** con parásitos. Al nacer pueden ganar o perder instrucciones.
- **Longitud libre, sin parásitos.**
- **Longitud libre y gratis:** con parásitos, y ser largo no cuesta nada.

En las tres primeras, cada instrucción encarece criar lo mismo.

**Las medidas** son dos, al final y de media en los vivos: cuántas de cada 10 crías mandan lejos, y cuántas instrucciones miden.

## Qué he visto antes de lanzar

**Un fallo mío, corregido.** En los primeros ensayos la longitud fija era gratis y la libre se pagaba, así que cambiaban dos cosas a la vez. Lo igualé y repetí el ensayo.

**El ensayo bueno, de 20 mundos** (184901 a 184920), que no se usa:

| | Crías lejos, de cada 10 | Instrucciones, mediana |
|---|---|---|
| Longitud fija | 6,9 | 22 |
| Longitud libre | **2,4** | **36** |
| Libre, sin parásitos | 1,3 | 20 |
| Libre y gratis | 1,7 | 49 |

Se extinguió una partida, de las de longitud fija.

## Criterio

**Validez:** hacen falta 135 mundos con población al empezar. Contaré las extinciones de cada tipo.

Dos pruebas principales, bilaterales, sobre la media de los mundos, cambiando signos al azar. Umbral p < 0,025 cada una:

1. **¿Dejan de separarse?** **Predigo** que sí: con parásitos, mandan lejos a menos crías si la longitud es libre que si es fija. Si una partida se extingue, cuenta en contra: como 0 en las de longitud fija y como 10 en las de libre.
2. **¿Se alargan por los parásitos?** **Predigo** que sí: con la longitud libre, acaban más largos con parásitos que sin ellos, en los mundos donde queda alguien en las dos.

**Potencia:** más del 99 % para las dos, aunque los efectos fueran la mitad que en el ensayo.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Si pueden elegir, se defienden sobre todo alargándose |
| Sí | No | Dejan de separarse, y no veo que se alarguen por los parásitos |
| No | Sí | Se alargan por los parásitos, y no veo que dejen de separarse |
| No | No | No veo que una defensa sustituya a la otra |

**Sin predicción:** si con la longitud libre todavía mandan lejos a más crías con parásitos que sin ellos, y lo que pasa cuando ser largo es gratis.

## Límites conocidos

- Cuál se quedan depende de lo que cuesta cada una. Con otros precios podría ganar la otra.
- Con la longitud libre también cambia algo más: si una cría gana una instrucción, no se le quita otra para compensar. Con la fija, sí.
- La mezcla, que es otra defensa, está apagada.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 184001 184150 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/184-con-cual-se-quedan/run.ts
node experiments/184-con-cual-se-quedan/analyze.ts
```
