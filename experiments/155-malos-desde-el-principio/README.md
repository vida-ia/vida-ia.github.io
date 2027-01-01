# 155: ¿Tienen que empeorar poco a poco?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

La mezcla gana mundos mientras los parásitos empeoran sin freno (153), y deja de ganarlos si ser agresivo les cuesta (154). **¿Importa que empeoren poco a poco, o basta con que sean igual de malos desde el principio?**

## Diseño

240 mundos nuevos (semillas 155001 a 155240), con las partidas largas del 153: mitad que mezcla todas sus crías y mitad que se reproduce sola, con los mismos programas. Una de cada cien crías cambia de costumbre, cada cría mide lo mismo que su madre y la longitud no cuesta nada. Duran 72.000 ticks. Una partida de cada tipo por mundo:

- **Evolucionan:** empiezan dejando 3 crías por víctima y cada uno hereda cuántas deja. Como en el 153, donde acabaron en 23.
- **Malos desde el principio:** dejan 20 crías siempre. Ese número no evoluciona.

Ser agresivo no cuesta nada en ninguna de las dos.

**La medida** es la del 153: nueve tramos de 8.000 ticks, y la mezcla tiene un mundo en un tramo si de media se mezclan más de la mitad de los vivos.

## Qué he visto antes de lanzar

Un prototipo de 4 mundos (155931 a 155934) y **un ensayo de 20** (155901 a 155920), que no se usan. Mundos de la mezcla en el ensayo:

| Ticks | 8.000 | 24.000 | 40.000 | 56.000 | 72.000 |
|---|---|---|---|---|---|
| Evolucionan | **2** | 7 | 7 | 6 | **7** |
| Malos desde el principio | **9** | 9 | 8 | 6 | **7** |

Salen de sitios muy distintos y acaban igual. Con los malos desde el principio, de los 9 mundos que tenía conserva 6.

En el prototipo los programas acababan más largos con los malos, y pensé que esa era la clave. En el ensayo casi no hay diferencia, 22 instrucciones contra 21, y lo dejo.

## Criterio

**Validez:** hacen falta 200 mundos con víctimas vivas en el primer tramo y en el último, en las dos partidas. **Control positivo:** en el primer tramo matan más los malos desde el principio, en la mayoría de los mundos, con p < 0,05.

Dos pruebas principales, binomiales y bilaterales, umbral p < 0,025 cada una:

1. **¿Ayudan antes los malos desde el principio?** De los mundos que la mezcla tiene en el primer tramo con un solo tipo de parásito, **predigo** que la mayoría son con los malos.
2. **¿Avanza más con los que evolucionan?** Cuento lo que la mezcla gana o pierde en cada mundo entre el primer tramo y el último. Donde es distinto en las dos partidas, **predigo** que en la mayoría le va mejor con los que evolucionan.

**Potencia:** espero unos 80 mundos para cada una. Con 70, el 88 % si siete de cada diez van como predigo.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Ser malos da un empujón al principio; el avance largo viene de ir empeorando |
| Sí | No | Los malos desde el principio sirven igual o mejor todo el tiempo |
| No | Sí | Solo cuenta ir empeorando |
| No | No | No veo que el orden importe |

**Sin predicción:** con cuál acaba teniendo más mundos, y si con los malos desde el principio gana o pierde mundos con el tiempo. En el ensayo perdió 3 y ganó 1, muy pocos para apostar.

## Límites conocidos

- Quien empieza con más mundos tiene menos por ganar. Parte de la segunda prueba puede venir de ahí, y por eso miro también si con los malos pierde mundos.
- Los que evolucionan pasan de las 20 crías al final, así que no son iguales de malos en todo momento.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 155001 155240 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/155-malos-desde-el-principio/run.ts
node experiments/155-malos-desde-el-principio/analyze.ts
```
