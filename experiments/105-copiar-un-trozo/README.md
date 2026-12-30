# 105: ¿Cuánto tiene que copiar el parásito?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Mezclarse compensa con parásitos que copian el programa de su víctima (102), y no con los que mutan a ciegas (104). ¿Basta con copiar un poco?

**Además, un descuido del 102.** Allí los parásitos copiaban de dos maneras a la vez, y solo expliqué una como copia:

- Una de cada diez crías se llevaba el programa de la víctima.
- Cada 20 ticks llegaba uno de fuera con el programa de alguien vivo elegido al azar.

No sé cuál de las dos hacía compensar mezclarse. En el 104 también cambié las dos a la vez.

## Antecedentes

- El 102, el 103 y el 104.
- No he buscado trabajos nuevos.

## Diseño

El del 102. 300 mundos nuevos (semillas 105001 a 105300), adaptados durante 65.000 ticks. Dos mitades empiezan con programas idénticos y comparten un mundo lleno durante 10.000 ticks, con mutación. En una, cada cría se mezcla con un vivo de su mitad; en la otra, nunca.

Cada partida se juega con cuatro clases de parásitos, dos veces cada una:

| | Las crías | Los que llegan de fuera, uno cada 20 ticks |
|---|---|---|
| **Un trozo** | Todas copian una instrucción de la víctima, en un sitio al azar | Traen una llave del principio |
| **Entero** | Una de cada diez copia el programa entero | Traen una llave del principio |
| **De fuera** | Nunca copian | Traen el programa de alguien vivo |
| **Las dos cosas** | Una de cada diez copia el programa entero | Traen el programa de alguien vivo |

La última es la del 102. Lo demás no cambia.

**Nuevo:** `approach` en los parásitos, que acerca una llave a la víctima en un solo sitio, con su test.

## Qué he visto antes de lanzar

30 mundos de ensayo (105901 a 105930), que no se usan. No incluyen la cuarta clase:

| | Gana la que se mezcla | Pierde |
|---|---|---|
| Un trozo | 4 | 20 |
| Entero | 13 | 12 |
| De fuera | 15 | 12 |

A quien se mezcla le va mejor con los de fuera que con los del trozo en 17 mundos, y peor en ninguno. Los de fuera contra los del programa entero: mejor en 7, peor en 4. Yo esperaba que copiar un trozo sirviera de algo y que los de fuera importaran poco.

## Criterio

**Validez:** hacen falta 240 mundos con resultado en los cuatro casos. **Control positivo:** se repite el 102. Con las dos cosas, la mitad que se mezcla gana en más de la mitad de los mundos, con p < 0,05.

Dos pruebas principales sobre los mundos, sin los empates, umbral p < 0,025 cada una:

1. **¿Protege más a quien se mezcla que lleguen de fuera que copiar un trozo?** Mundos en que le va mejor con los de fuera. **Predigo** que la mayoría (binomial bilateral).
2. **¿Bastan los de fuera para que mezclarse compense?** Mundos en que gana la que se mezcla. **Predigo** que no hay diferencia grande con un solo padre: prueba de equivalencia, margen de 0,15.

**Potencia:** la primera, con 100 mundos en que haya diferencia y 70 del mismo lado, 97 %. La segunda, con 250 mundos decididos, 99 % si no hay diferencia y 83 % si la proporción real es de 56 de cada 100, como en el ensayo.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sin diferencia grande | Unos pocos parásitos al día quitan a la mezcla su desventaja. Copiar un trozo, no tanto |
| Sí | Gana la mezcla | Bastan unos pocos parásitos al día para que compense |
| Sí | Gana un solo padre | Los de fuera ayudan más que copiar un trozo, pero no bastan |
| No se ve | Cualquiera | No puedo decir cuál de los dos importa más |

Para la 2, si la equivalencia no sale, miro la binomial. Si tampoco sale, quedará sin decidir. Si salen las dos, hay una diferencia y no es grande.

**Secundarias, sin umbral:** quién gana en cada caso, los de fuera contra los del programa entero, el entero contra el trozo, las dos cosas contra cada una por separado, partidas vacías y muertes.

## Límites conocidos

- Los mismos del 102: parásitos muy agresivos, con una configuración que elegí entre 12.
- "Un trozo" y "entero" se diferencian en dos cosas: cuánto copian y cuántas crías lo hacen.
- Uno de fuera, elegido al azar entre los vivos, suele traer el programa más común. Es una forma suave de perseguir lo común, como la enfermedad del 100.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 105001 105300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/105-copiar-un-trozo/run.ts
node experiments/105-copiar-un-trozo/analyze.ts
```

## Resultados

Ejecutado la mañana del 2026-12-30 en GitHub Actions, sin paradas. Datos en `results.json`.

**Validez:** se cumple. Cuentan 297 mundos; pedía 240. **Control positivo:** se repite el 102. Con las dos cosas, la mitad que se mezcla gana en 175 de 267, p = 4e-7.

1. **¿Protege más a quien se mezcla que lleguen de fuera que copiar un trozo? Sí.** Le va mejor en 130 de 140 mundos, p = 9e-28. Predicción cumplida.
2. **¿Bastan los de fuera para que mezclarse compense? No, dejan un empate.** Gana la que se mezcla en 135 de 264 mundos. La equivalencia sale, p = 3e-6. Predicción cumplida.

| | Un trozo | Entero | De fuera | Las dos cosas |
|---|---|---|---|---|
| Gana la que se mezcla | 64 de 260 | 113 de 253 | 135 de 264 | 175 de 267 |
| Muertes por parásito | 1.745.768 | 2.040.617 | 4.108.589 | 3.935.104 |

**Secundarias,** mundos en que a quien se mezcla le va mejor:

- Con las dos cosas que solo con los de fuera: 98 de 115.
- Con las dos cosas que solo copiando entero: 107 de 114.
- Con los de fuera que copiando entero: 71 de 108.
- Copiando entero que copiando un trozo: 99 de 111.

## Conclusión

**La ventaja del 102 necesita las dos formas de copiar a la vez.** Cada una por separado quita a la mezcla su desventaja y la deja en empate. Juntas hacen que gane.

**No es cuestión de matar más.** Los de fuera solos matan más que las dos cosas juntas, y aun así protegen menos a quien se mezcla.

**Copiar una sola instrucción cada vez se queda corto,** aunque lo hagan todas las crías.

**Lo que no prueba:**

- Por qué se suman. Sospecho que los de fuera encuentran al más común y las crías que copian siguen sus cambios. No lo he medido.
- Que un parásito real pueda hacer algo parecido. Los míos copian el programa entero, y los de fuera conocen a un vivo sin haberlo encontrado antes.

**Siguiente paso posible:** ver si la costumbre de mezclarse aparece sola, en vez de ponerla yo.
