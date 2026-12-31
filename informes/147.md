# 147: ¿Los parásitos que evolucionan hacen rentable mezclarse?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Dos cosas que ya sé. Mezclarse compensa con parásitos agresivos y no con los flojos (110). Y los parásitos, si pueden evolucionar, se vuelven agresivos solos (144). ¿Se juntan? Si empiezo con parásitos flojos y los dejo evolucionar, ¿acaban empujando a sus víctimas a mezclarse?

## Diseño

300 mundos nuevos (semillas 147001 a 147300). Las víctimas son los programas de un mundo adaptado durante 65.000 ticks, con un solo padre. En cada partida hay **dos costumbres**: mezclar todas las crías con cualquiera del mundo, o reproducirse solo. Empiezan mitad y mitad, con los mismos programas. **Una de cada cien crías cambia de costumbre,** así que ninguna desaparece para siempre. Partidas de 24.000 ticks, dos de cada tipo. Alargarse cuesta lo de siempre al criar.

Los parásitos empiezan dejando 3 crías por víctima, caen en cualquier sitio y ser agresivo no les cuesta nada:

- **Evolucionan:** cada uno hereda cuántas crías deja, como en el 144.
- **No evolucionan:** el control. Ese número se hereda pero no hace nada, y todos dejan siempre 3.

**La medida:** qué parte de los vivos se mezcla, de media en los últimos 8.000 ticks y en las dos partidas. Digo que **la mezcla se impone** en un mundo si pasa de la mitad.

## Qué he visto antes de lanzar

Dos prototipos con 14 mundos (147931 a 147944). En el primero las costumbres no cambiaban, y la mezcla perdía antes de que los parásitos se volvieran peligrosos. Por eso añadí el cambio de costumbre. Y **un ensayo de 20** (147901 a 147920), que no se usan:

| | Evolucionan | No evolucionan |
|---|---|---|
| Mundos en que la mezcla se impone | **5 de 20** | 0 de 20 |
| Parte que se mezcla (mediana) | 15 % | 12 % |
| Crías que heredan, al final | 12,8 | 4,0 |

**Los mundos se parten en dos.** Con parásitos que evolucionan, en 9 de 20 se mezcla menos de una décima parte, y en 4, entre seis y siete décimas. La medida que tenía fijada era la media, y ahí la diferencia no se ve clara: 12 mundos contra 8. **La de «se impone» la elegí después de ver ese reparto.**

## Criterio

**Validez:** hacen falta 240 mundos con víctimas vivas en los últimos 8.000 ticks en los dos tipos de partida. **Control positivo:** se repite el 144. El número de los que evolucionan acaba por encima del que no hace nada en la mayoría de los mundos, con p < 0,05.

Dos pruebas principales, binomiales y bilaterales, umbral p < 0,025 cada una:

1. **¿Empujan a mezclarse?** Cuento los mundos donde la mezcla se impone con un solo tipo de parásito. **Predigo** que en la mayoría de ellos es con los que evolucionan.
2. **¿Es lo normal?** **Predigo** que no: incluso con los que evolucionan, los que se mezclan son menos de la mitad en la mayoría de los mundos.

**Potencia:** espero unos 75 mundos para la primera. Con 45 bastaría para verla el 87 % de las veces si tres de cada cuatro son con los que evolucionan.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | No es lo normal | Los parásitos que evolucionan hacen que la mezcla se imponga en algunos mundos, no en la mayoría |
| Sí | Es lo normal | Hacen que se imponga casi siempre |
| Sí | No se sabe | Empujan a mezclarse, más o menos en la mitad de los mundos |
| No se ve | Cualquiera | No veo que empujen a mezclarse |

**Secundarias, sin umbral:** la media de los que se mezclan, su reparto entre mundos y la longitud de los programas. **Sospecho que donde la mezcla no se impone las víctimas han encontrado la otra defensa, alargarse** (111), y que la que llega antes estorba a la otra (118 y 119): en el ensayo miden 27 instrucciones, y 20 donde se impone.

## Límites conocidos

- La longitud no puede probar esa sospecha. Quien se mezcla conserva el largo de su madre, así que donde hay mezcla los programas crecen menos de todos modos.
- Los parásitos siguen volviéndose peores al acabar la partida. Con más tiempo podría cambiar.
- El cambio de costumbre lo puse yo, igual de fácil en los dos sentidos.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 147001 147300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/147-parasitos-que-empujan/run.ts
node experiments/147-parasitos-que-empujan/analyze.ts
```
