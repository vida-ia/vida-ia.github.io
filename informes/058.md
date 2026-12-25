# 058: ¿Se contagia la esterilidad, o solo coincide?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 057, una pareja estéril daba un 35 % de crías estériles y una fértil un 0,6 %. Pero nadie eligió las parejas: las estériles abundaban al final, y podían parecerse menos a la madre. Aquí las elijo yo, en poblaciones nuevas. ¿Sigue siendo peor la pareja estéril? ¿Y si las dos cambian el programa de la madre por igual?

## Diseño

**Poblaciones nuevas** (semillas 58001 a 58090): 25.000 ticks con un solo padre y 25.000 mezclando solo con quien cría. De ahí salen 1.200 fundadores, todos fértiles según la prueba, a un mundo lleno. Sin mutación y con cualquiera de los vivos como pareja, siguen 30.000 ticks, como en el 057.

**El ensayo:** con el mundo parado en ese momento, elijo al azar 400 madres entre los vivos fértiles. A cada una le doy tres crías, todas con el mismo sorteo del trozo que se copia:

- con una **pareja estéril**, al azar entre los vivos estériles;
- con una **pareja fértil**, al azar entre los vivos fértiles;
- con una **pareja fértil igualada**: la primera, de hasta 200 al azar, que cambia tantas instrucciones de la madre como la estéril. Si no hay, o si la estéril no cambia ninguna, esa madre no cuenta para la segunda prueba.

**La prueba de fertilidad es nueva** (`fertility.ts`): copias exactas del programa en un mundo pequeño, solas, sueltas o apretadas, con más o menos comida y energía. Es fértil si alguna tiene una cría en 100 ticks, en 10 intentos. La del 057 ponía al programa solo y fallaba con los que crían entre vecinos.

## Qué he visto antes de lanzar

- **Calibración, en 12 poblaciones del 055:** la prueba nueva acepta entre el 96 y el 100 % de los programas a los que vi tener crías, también en las cuatro donde la vieja no aceptaba a casi ninguno, y a ningún esterilizado.
- **Ensayo, en semillas de fuera (58990 a 58992):** entre 311 y 350 de cada 400 madres encuentran pareja igualada. También vi que los estériles eran entre el 39 y el 62 % de los vivos, así que no predigo nada sobre eso. No he mirado cuántas crías salen estériles.

## Criterio

**Validez:** un mundo cuenta si arranca, si al final tiene al menos 20 estériles y 20 fértiles, si la prueba acepta al menos al 90 % de los padres vistos criar en los últimos 1.000 ticks, y si hay al menos 100 madres con pareja igualada. Hacen falta 75 mundos.

**Efecto mínimo que me importa:** 7 de cada 10 mundos; la potencia es del 93 % con 90 mundos y del 89 % con 75.

Dos pruebas principales, binomiales sobre los mundos, bilaterales, umbral p < 0,025 cada una. Los empates quedan fuera:

1. **Al azar:** más crías estériles con la pareja estéril que con la fértil. **Predigo** que sí.
2. **Igualada:** lo mismo, comparando con la pareja fértil que cambia lo mismo. **Predigo** que sí.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Se contagia: importa qué trozo se recibe, no solo cuánto cambia |
| Sí | No | La pareja estéril es peor porque se parece menos a la madre. No hay nada propio de la esterilidad |
| No | Cualquiera | Lo del 057 era coincidencia |
| Otra cosa | | Se cuenta tal cual |

"Sin diferencia" solo si la prueba de equivalencia (margen de 0,2) da p < 0,025.

**Secundarias, sin umbral:** las proporciones de crías estériles, cuánto cambia cada pareja y la proporción de estériles al final, para comparar con el 057.

## Límites conocidos

- Igualar por número de instrucciones no iguala cuáles son. Una pareja fértil puede cambiar partes que importan menos, y eso es parte de lo que llamo contagio.
- Las madres sin pareja igualada quedan fuera de la segunda prueba, y pueden ser distintas de las demás.
- Es un ensayo de una generación con el mundo parado. No mide cuánto se extiende.

## Ejecución

```sh
seq 58001 58090 | xargs -P 3 -L 1 node --max-old-space-size=256 experiments/058-parejas-al-azar/run.ts
node experiments/058-parejas-al-azar/analyze.ts
```

## Resultados

Ejecutado el 2026-12-25. Datos en `results.json`.

**Validez: no se cumple.** Quedan 64 mundos válidos y había fijado 75. Por eso cuenta como "a medias", aunque las dos predicciones se cumplan.

- **17 mundos** caen porque la prueba no acepta al 90 % de los padres. Pero en 16 de ellos no había ningún padre que mirar: nadie crió en los últimos 1.000 ticks. Escribí mal el criterio, que cuenta "no hay padres" como "la prueba falla". Solo en uno falla de verdad (acepta a 135 de 200).
- **11 mundos** tienen menos de 20 estériles o menos de 20 fértiles, y 6 no llegan a 100 madres con pareja igualada. Algunos fallan por más de un motivo.

En los 64 válidos:

1. **Al azar:** más crías estériles con la pareja estéril en 64 de 64 mundos, p = 10⁻¹⁹.
2. **Igualada:** también en 64 de 64, p = 10⁻¹⁹.

| Crías estériles (mediana de los mundos) | Pareja estéril | Pareja fértil |
|---|---|---|
| Al azar | 34 % | 0,3 % |
| Igualada: las dos cambian lo mismo | 39 % | 0,6 % |

**Visto después:** contando los 84 mundos donde se pudo emparejar a las madres, sin excluir ninguno, sale 84 de 84 en las dos.

Al final del seguimiento, los estériles son el 44 % de los vivos (mediana). En el 057 eran el 29 %, con otras poblaciones y otra prueba.

## Conclusión

**Es la primera fila de la tabla: la esterilidad se contagia.** Con la misma madre, el mismo sorteo y el mismo número de instrucciones cambiadas, una pareja estéril deja estéril a una de cada tres crías. Una fértil, casi a ninguna. No es que las estériles se parezcan menos: es que el trozo que prestan lleva dentro lo que está roto.

El mínimo de mundos no se cumplió, pero no por algo que favorezca el resultado: en los mundos excluidos donde se pudo medir pasa lo mismo.

**Visto después, sin explicar:** en 16 de 90 mundos dejan de nacer crías al final, y en algunos la mayoría de los vivos pasa la prueba de fertilidad. Podrían criar y no lo hacen.
