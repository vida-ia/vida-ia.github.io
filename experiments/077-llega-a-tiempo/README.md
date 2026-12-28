# 077: ¿Llega a tiempo?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

En el 070, elegir a la pareja más parecida de diez protegía a dos familias especialistas que comparten mundo. En el 076, esa costumbre aparecía sola, pero despacio. ¿Llega a tiempo de protegerlas si aparece cuando ya se han juntado? ¿Y si cada familia la trae de su casa?

## Antecedentes

Los del 070. La teoría distingue desde hace tiempo entre una preferencia que evoluciona cuando dos poblaciones se reencuentran y otra que ya estaba antes. No he buscado trabajos nuevos para este experimento.

## Diseño

300 parejas nuevas de familias hermanas (semillas 77001 a 77300):

1. **Pasado común:** 25.000 ticks.
2. **Separadas, con comidas distintas:** 40.000 ticks sin mezclarse.
3. **Separadas y mezclándose en casa:** 20.000 ticks más. Aquí nadie elige al principio y el número de candidatos cambia solo, como en el 076.
4. **Juntas:** 25.000 ticks, cada una en su mitad, con la barrera del 070, que solo deja pasar 1 de cada 100 cruces. Todas las crías se mezclan y la pareja puede ser cualquiera del mundo.

El último paso solo se hace con las parejas que llegan siendo dos especialistas: ventaja en casa de al menos 0,3, el corte que uso desde el 035. Sin especialistas no hay nada que proteger, y se decide antes de repartir las versiones.

Cuatro versiones, con los mismos fundadores:

| Versión | Candidatos al juntarse | Después |
|---|---|---|
| **A ciegas** | 1 | El número cambia, pero se queda con la primera |
| **Tarde** | 1 | El número cambia y se queda con la más parecida |
| **Preparadas** | Los que cada una trae de casa | Igual que "Tarde" |
| **Diez** | 10 | Fijo, como en el 070 |

**La medida** es la del 070: quedan las dos familias si, al final, la línea de madres de cada hermana tiene más de la mitad de su lado.

Mirar candidatos es gratis.

## Qué he visto antes de lanzar

Dos ensayos con semillas de fuera, que no se usan:

- **El primero**, de 12 parejas, separaba a las familias solo 20.000 ticks sin mezcla. La mitad llegaba sin ser especialista, así que subí a 40.000 y añadí el corte.
- **El segundo**, de 24 parejas (semillas 77969 a 77992), es el diseño de arriba. Hay 16 parejas de especialistas. Las dos familias quedan en 0 a ciegas, 2 tarde, 8 preparadas y 8 con diez.
- Las preparadas traen de casa unos 8 candidatos. Las que empiezan tarde tienen unos 3 a los 2.500 ticks, cuando ya se han perdido muchas familias.

## Criterio

**Validez:** hacen falta 160 parejas de especialistas con los duelos terminados en las cuatro versiones. **Control positivo:** con diez, las dos familias quedan más a menudo que a ciegas, p < 0,05.

Dos pruebas principales, binomiales sobre los mundos donde quedan las dos familias en una versión y no en la otra, bilaterales, umbral p < 0,025 cada una:

1. **¿Quedan más a menudo tarde que a ciegas?** **Predigo** que sí, pero en pocos mundos.
2. **¿Quedan más a menudo preparadas que tarde?** **Predigo** que sí.

**Efecto mínimo que me importa:** en la primera, que queden solo tarde en el 10 % de los mundos y solo a ciegas en el 2 %; la potencia es del 73 % con 160 mundos y del 85 % con 200, que son los que espero. En la segunda, 20 % y 5 %; 95 % con 160.

| 1 | 2 | Lectura |
|---|---|---|
| Sí | Sí | Llega a tiempo algunas veces, pero sirve mucho más traerla de casa |
| Sin decidir | Sí | No se ve que llegue a tiempo; traerla de casa sí protege |
| Sí | Sin decidir | Llega a tiempo, y no se ve que traerla de casa añada nada |
| Otra cosa | | Se cuenta tal cual |

Si una prueba no sale, quedará sin decidir: con esta medida no puedo concluir "sin diferencia".

**Secundarias, sin umbral:** preparadas contra diez, en cuántos mundos siguen las dos familias en cada momento, la ventaja en casa al final y cuántas parejas vienen de la otra mitad.

## Límites conocidos

- La línea de madres dice quién fue la madre, no de quién son los genes.
- Comparar programas lo sigue poniendo el mundo. Lo que evoluciona es cuánto se usa.
- "Preparadas" y "Tarde" se distinguen en el número con el que llegan. No sé cuánto de lo que ocurra se debe a que además ese número sigue subiendo.
- Cuánto trae cada familia depende de los 20.000 ticks que le doy en casa.
- La barrera la pongo yo.

## Ejecución

```sh
seq 77001 77300 | xargs -P 6 -L 1 node --max-old-space-size=256 experiments/077-llega-a-tiempo/run.ts
node experiments/077-llega-a-tiempo/analyze.ts
```
