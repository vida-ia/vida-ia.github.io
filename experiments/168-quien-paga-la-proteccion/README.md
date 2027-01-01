# 168: ¿Le sale a cuenta elegir al distinto?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Si todos se mezclan con el menos parecido de tres que encuentran, los parásitos matan casi la mitad (167). Pero lo que protege a todos puede no convenir a quien lo hace. **En un mundo con las dos costumbres, ¿quién se queda con el sitio: quien busca al distinto o quien se mezcla con el primero que encuentra?**

En el 137 buscar al más distinto perdía, pero allí elegían entre diez y se mezclaban en una de cada diez crías. Aquí uso las condiciones del 167.

## Diseño

120 mundos nuevos (semillas 168001 a 168120). Todos se mezclan en 3 de cada 10 crías y se encuentran con tres vivos de cualquier sitio. **Dos mitades idénticas** comparten mundo, y cada programa empieza una vez en cada una:

- **Buscan al distinto:** se quedan con el menos parecido de los tres.
- **No eligen:** se quedan con el primero.

Dos partidas de 24.000 ticks **con parásitos** que dejan 20 crías, y dos **sin parásitos**. Las crías tienen la costumbre de su madre.

**La medida** es qué parte de los vivos busca al distinto a los 3.000 ticks, de media en las partidas donde queda alguien. Si diera igual, sería la mitad. También miro a los 1.000, 8.000 y 24.000.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (168901 a 168920), que no se usa. Parte de los vivos que busca al distinto:

| Ticks | 1.000 | 3.000 | 8.000 | 24.000 |
|---|---|---|---|---|
| Con parásitos | 46 % | **30 %** | 21 % | 17 % |
| Sin parásitos | 28 % | **13 %** | 8 % | 5 % |

Elegí los 3.000 ticks después de ver esta tabla.

## Criterio

**Validez:** hacen falta 90 mundos con alguien vivo a los 3.000 ticks en al menos una partida de cada tipo. **Control positivo:** se repite el 137. Sin parásitos, a los 1.000 ticks los que buscan al distinto son menos de la mitad en la mayoría de los mundos, con p < 0,05.

Dos pruebas principales a los 3.000 ticks, bilaterales, sobre la media de los mundos, cambiando signos al azar. Umbral p < 0,025 cada una:

1. **Con parásitos, ¿le sale a cuenta?** **Predigo** que no: son menos de la mitad.
2. **¿Ayudan los parásitos?** **Predigo** que sí: son más que en el mundo sin ellos.

**Potencia:** más del 99 % para las dos con efectos como los del ensayo. Si fueran la mitad, un 93 % y un 88 %.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Los parásitos hacen que elegir al distinto salga menos caro, pero no compensa: protege a todos y lo paga quien lo hace |
| Sí | No | Sale mal, y no veo que los parásitos cambien nada |
| No | Sí | Los parásitos lo ayudan y no veo que pierda |
| No | No | No veo diferencia en ningún caso |

## Límites conocidos

- No mide por qué sale caro. En el 137 supuse que el más distinto suele ser alguien que funciona mal, y sigue sin medirse.
- Las dos mitades comparten parásitos, así que la protección de una le llega a la otra. Eso es justo la pregunta, pero aquí no mido cuánta llega.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 168001 168120 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/168-quien-paga-la-proteccion/run.ts
node experiments/168-quien-paga-la-proteccion/analyze.ts
```
