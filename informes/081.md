# 081: ¿Mezclarse en casa ayuda a entenderse fuera?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 066, dos familias separadas dejaban de entenderse en 40.000 ticks: sus crías cruzadas salían peor. En el 080, otros 40.000 no añadieron nada. Una diferencia es que en el 066 cada cría tenía un solo padre, y en el 080 todas se mezclaban dentro de su familia. ¿Mezclarse en casa frena la incompatibilidad con la hermana? Y si lo hace, ¿es porque aguantan mejor cualquier mezcla?

## Antecedentes

El 066, el 067 y el 080. Que la reproducción sexual favorezca programas que toleran la mezcla es una idea conocida en biología evolutiva. No he buscado trabajos para este experimento, así que no presento nada de esto como nuevo.

## Diseño

100 mundos nuevos (semillas 81001 a 81100): 25.000 ticks de pasado común con un solo padre, y después dos hermanas separadas 40.000 ticks, las dos con la misma comida. Dos versiones, con los mismos fundadores:

- **Solas:** cada cría tiene un solo padre, como en el 066.
- **Mezclándose en casa:** cada cría se mezcla con alguien al azar de su propia familia. Nadie elige.

**Las medidas** son dos, a los 40.000 ticks. En las dos, de 300 crías de padres fértiles, cuántas pueden criar:

- **Con la hermana:** un padre de cada familia.
- **Con extrañas:** un padre de una hermana y otro de una estirpe ajena, que solo comparte con ellas el primer antepasado. Es la misma estirpe para las dos versiones y tiene un solo padre. Se toma la media de las dos hermanas.

Si mezclarse en casa enseña a aguantar cualquier mezcla, debería notarse también con extrañas. Si solo conserva algo común con la hermana, no.

## Qué he visto antes de lanzar

Doce mundos de fuera (semillas 81981 a 81992), que no se usan:

- Con la hermana, la fertilidad es mayor mezclándose en casa en 12 de 12. Las medianas son 95 % y 63 %.
- Con extrañas, es mayor en 10 de 12, pero por poco: 50 % y 42 %.
- Las hermanas que se mezclan en casa también se separan. Al final solo comparten un 11 % de instrucciones en el mismo sitio, y las solas un 2 %.

## Criterio

**Validez:** un mundo cuenta si hay padres fértiles en todos los cruces. Hacen falta 85.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera:

1. **Con la hermana, ¿es mayor la fertilidad mezclándose en casa?** **Predigo** que sí.
2. **¿Y con extrañas?** **Predigo** que sí, aunque con una diferencia más pequeña.

**Efecto mínimo que me importa:** 70 de cada 100 mundos. La potencia es del 97 % con 100 mundos y del 91 % con 80.

"Sin diferencia" solo si la prueba de equivalencia (margen de 0,20) da p < 0,025.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Mezclarse en casa frena la incompatibilidad, y en parte porque se aguanta mejor cualquier mezcla |
| Sí | Sin diferencia | La frena solo con la hermana: conservan algo en común |
| No | Cualquiera | La parada del 080 se debe a otra cosa |
| Otra cosa | | Se cuenta tal cual |

**Secundarias, sin umbral:** la fertilidad a los 10.000 y 20.000 ticks, si llega a superar la del principio, dentro de cada familia, y cuánto comparten los programas.

## Límites conocidos

- El parecido cuenta instrucciones idénticas en el mismo sitio. Dos programas pueden encajar sin que esa cuenta lo vea.
- La mezcla copia un bloque en el mismo sitio y conserva el largo de la madre. Con otra forma de mezclar podría salir otra cosa.
- En el 080 las familias llevaban 40.000 ticks con un solo padre antes de mezclarse. Aquí no, así que esto no reproduce su caso exacto.

## Ejecución

```sh
seq 81001 81100 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/081-mezclarse-en-casa/run.ts
node experiments/081-mezclarse-en-casa/analyze.ts
```

## Resultados

Ejecutado la madrugada del 2026-12-29, sin paradas. Datos en `results.json`.

**Validez:** se cumple, los 100 mundos son válidos.

1. **Con la hermana, la fertilidad es mayor mezclándose en casa:** en 90 de 100 mundos, p = 3e-17. Predicción cumplida.
2. **Con extrañas, también:** en 71 de 100, p = 3e-5. Predicción cumplida.

| Crías que pueden criar (mediana de 100 mundos) | Solas | Mezclándose en casa |
|---|---|---|
| Con la hermana, a los 10.000 ticks | 79 % | 98 % |
| A los 20.000 | 75 % | 97 % |
| A los 40.000 | 70 % | 97 % |
| Con extrañas, a los 40.000 | 50 % | 53 % |
| Dentro de su familia, a los 40.000 | 89 % | 98 % |
| Instrucciones iguales en el mismo sitio entre hermanas, a los 40.000 | 3 % | 8 % |

Al separarse, la fertilidad entre hermanas era del 88 %.

**Secundarias, sin umbral:**

- **Mezclarse en casa no solo la conserva: la sube.** A los 40.000 ticks es mayor que al separarse en 78 de 100 mundos. Con un solo padre, en 15 de 98.
- **No hace falta parecerse para entenderse.** En 26 mundos con mezcla en casa, las hermanas comparten como mucho el 5 % de las instrucciones, y aun así el 92 % de sus crías cruzadas puede criar. Con un solo padre son 62 mundos, y cría el 55 %.

## Conclusión

**Mezclarse dentro de la propia familia mantiene la compatibilidad con la hermana, aunque nunca se vean.** Con un solo padre se va perdiendo; mezclándose en casa se queda por encima de donde empezó.

Mi primera idea era que aprenden a aguantar cualquier mezcla. Es verdad, pero explica poco: con extrañas ganan unos 3 puntos, y con la hermana 27. Lo principal es algo que las dos conservan de su pasado común. Mi medida de parecido no lo ve.

Encaja con el 080, donde la incompatibilidad se paraba cuando las familias se mezclaban en casa. No lo reproduce exactamente, porque allí ya habían pasado 40.000 ticks con un solo padre.

**Lo que no prueba:** qué es lo que conservan.

**Siguiente paso posible:** buscar en los programas qué instrucciones no se pueden tocar, y ver si las que se mezclan en casa las mantienen en el mismo sitio.
