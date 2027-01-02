# 186: ¿Y si mezclarse cuesta lo mismo que separarse?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Contra los parásitos de barrio, si las poblaciones pueden mezclarse, alargarse y separarse, usan sobre todo la mezcla (185). Pero la mezcla era la única defensa gratis. **Si mezclarse cuesta lo mismo que mandar lejos a una cría, ¿la siguen usando? ¿Vuelven a alargarse?**

## Diseño

200 mundos nuevos (semillas 186001 a 186200), como en el 185: las tres defensas empiezan libres y cambian solas, cada instrucción encarece criar, y se pierde el 40 % de las crías que van lejos. Los mismos programas juegan tres partidas de 20.000 ticks:

- **Mezcla gratis:** con parásitos, como en el 185.
- **Mezcla cara:** con parásitos. Se pierde también el 40 % de las crías mezcladas, con la energía que les dio la madre.
- **Mezcla cara, sin parásitos.**

**Las medidas** son tres, al final y de media en los vivos: cuántas de cada 10 crías mezclan, cuántas mandan lejos y cuántas instrucciones miden.

**Nuevo en el código:** `mixLoss`, apagado por defecto y con su prueba automática. Lo anterior sigue saliendo idéntico.

## Qué he visto antes de lanzar

**Un ensayo de 20 mundos** (186901 a 186920), que no se usa:

| | Mezclan, de cada 10 | Mandan lejos, de cada 10 | Instrucciones, media |
|---|---|---|---|
| Mezcla gratis | 2,4 | 1,4 | 23,6 |
| Mezcla cara | **0,9** | 2,2 | **28,4** |
| Mezcla cara, sin parásitos | 0,6 | 1,6 | 19,4 |

No se extinguió ninguna. En el 185, sin poder mezclarse, los programas llegaban a 37,3 instrucciones.

## Criterio

**Validez:** hacen falta 180 mundos con alguien vivo al final de las tres partidas. Contaré las extinciones de cada tipo.

Tres pruebas principales, bilaterales, sobre la media de los mundos, cambiando signos al azar. Umbral p < 0,0167 cada una:

1. **¿Se mezclan menos si cuesta?** **Predigo** que sí, con parásitos.
2. **¿Vuelven a alargarse?** **Predigo** que sí: con parásitos, acaban más largos si mezclarse cuesta.
3. **¿Siguen mezclándose por los parásitos?** **Predigo** que sí: pagando lo mismo, mezclan a más crías con parásitos que sin ellos.

**Potencia:** más del 99 % para las tres con efectos como los del ensayo. Si fueran la mitad, más del 90 %.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Sí | Sí | Sí | La mezcla aguanta el precio, pero solo en parte, y alargarse ocupa el hueco |
| Sí | Sí | No | Con ese precio se defienden alargándose, y no veo que se mezclen por los parásitos |
| Sí | No | – | Se mezclan menos, y no veo qué ocupa el hueco |
| No | – | – | No veo que el precio cambie cuánto se mezclan |

**Sin predicción:** si también mandan lejos a más crías.

## Límites conocidos

- Como la costumbre de mezclarse no puede bajar de 0 y cambia siempre un poco, nunca llega a desaparecer. Por eso la comparo con la de un mundo sano, no con cero.
- Cada tipo de precio es distinto. Alargarse se paga en energía, y las otras dos, en crías perdidas.
- Un solo precio, el 40 %.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 186001 186200 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/186-pagar-por-mezclarse/run.ts
node experiments/186-pagar-por-mezclarse/analyze.ts
```

## Resultados

Ejecutado el 2027-01-02 en GitHub Actions. Datos en `results.json`.

**Validez:** se cumple. Cuentan 197 de los 200 mundos; pedía 180. Se extinguieron 3 partidas con la mezcla cara y ninguna de las otras.

| | Mezclan, de cada 10 | Mandan lejos, de cada 10 | Instrucciones, media | Muertes por parásitos, mediana |
|---|---|---|---|---|
| Mezcla gratis | 3,0 | 1,8 | 22,0 | 10.833 |
| Mezcla cara | **1,0** | 2,3 | **26,7** | 21.991 |
| Mezcla cara, sin parásitos | 0,6 | 1,5 | 19,0 | 0 |

1. **¿Se mezclan menos si cuesta? Sí.** Mezclan a 2,0 crías menos de cada 10, con un intervalo del 95 % de 1,8 a 2,2, p = 0,00005. Predicción cumplida.
2. **¿Vuelven a alargarse? Sí.** Acaban 4,8 instrucciones más largos, de 3,8 a 5,8, p = 0,00005. Predicción cumplida.
3. **¿Siguen mezclándose por los parásitos? Sí, un poco.** Mezclan a 0,33 crías más de cada 10 que sin ellos, de 0,26 a 0,40, p = 0,00005. Pasa en 147 de 197 mundos. Predicción cumplida.

**Lo que miraba sin predicción:** también mandan lejos a 0,4 crías más de cada 10 cuando mezclarse cuesta, de 0,2 a 0,7, p = 0,004.

## Conclusión

**La mezcla aguanta el precio, pero solo en parte.** Cae a un tercio, y las otras dos defensas ocupan el hueco. Aun así, los parásitos la mantienen por encima de un mundo sano que paga lo mismo.

**La victoria del 185 dependía mucho de que fuera gratis.** Con el mismo precio que separarse, ya no manda sola: quedan las tres, repartidas.

**Un poco de mezcla parece bastar para mucho.** Con 1 de cada 10 crías mezcladas, los programas se quedan en unas 27 instrucciones. En el 185, sin poder mezclarse, llegaban a 37. Son experimentos distintos, así que la comparación es solo orientativa.

**Lo que no prueba:**

- Cuál elegirían si alargarse se pagara igual, en crías perdidas.
- Qué pasa con otros parásitos. Estos apenas se mueven.
