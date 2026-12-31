# 132: ¿Basta con que los hijos salgan distintos?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se publica antes de ejecutar.

## Pregunta

Mezclarse protege de los parásitos porque da hijos distintos (100 a 102), y ser distinto protege (129 a 131). Pero un hijo mezclado no es distinto de cualquier manera: lleva trozos de otro que está vivo y se reproduce. ¿Basta con salir distinto, o importa heredar algo que ya funcionaba?

En el 101 vi que mutar el doble no sustituye a mezclarse. Allí los cambios caían en otros sitios y en otra cantidad. Aquí los igualo.

## Diseño

300 mundos nuevos (semillas 132001 a 132300), adaptados durante 65.000 ticks, sin parásitos y con un solo padre. Con los programas de cada uno, **dos mitades idénticas** comparten mundo, y en cada una los hijos nacen de una de estas tres maneras:

- **Un solo padre:** la cría hereda el programa de la madre.
- **Mezcla:** en uno de cada diez nacimientos, la cría cambia un trozo por el mismo trozo de otro de su mitad.
- **Azar:** en uno de cada diez, cambian **las mismas instrucciones que habría cambiado la mezcla**, pero por otras al azar. La cría se diferencia de su madre en el mismo número de instrucciones, y no hereda nada de nadie más.

Las tres mutan además lo de siempre. Compiten por parejas, en partidas de 3.000 ticks, cuatro de cada tipo, sin el escalón en lo que cuesta vivir: **sin parásitos**, con parásitos de **8 crías** por víctima y con los **agresivos** (20).

**La medida:** qué parte de los vivos es de cada mitad a los 1.000 ticks, de media en las partidas donde queda alguien. Gana la que pasa de la mitad.

## Qué he visto antes de lanzar

En 6 mundos (132931 a 132936) probé a cambiar todas las crías y una de cada diez. Cambiándolas todas al azar, esa mitad casi desaparece con cualquier parásito, así que me quedé con una de cada diez.

**El ensayo:** 30 mundos (132901 a 132930), que no se usan. A los 1.000 ticks, mundos en que gana el primero:

| | Sin parásitos | 8 crías | Agresivos |
|---|---|---|---|
| Mezcla contra un solo padre | 9 de 30 | 24 de 30 | 27 de 30 |
| Azar contra un solo padre | 0 de 30 | **6 de 30** | 13 de 30 |
| Mezcla contra azar | 29 de 30 | **30 de 30** | 30 de 30 |

## Criterio

**Validez:** hacen falta 240 mundos con alguna partida viva a los 1.000 ticks en cada pareja con parásitos de 8 crías, y en azar contra un solo padre sin ellos. **Control positivo:** la medida nota algo que ya conozco del 109. Con parásitos agresivos, la mezcla gana a un solo padre en la mayoría de los mundos, con p < 0,05.

Tres pruebas principales con parásitos de 8 crías, binomiales y bilaterales sobre los mundos, sin los empates, umbral p < 0,0167 cada una:

1. **Mezcla contra azar.** **Predigo** que gana la mezcla en la mayoría.
2. **Azar contra un solo padre.** **Predigo** que el azar pierde en la mayoría: salir distinto no basta para compensar lo que se rompe.
3. **¿Sirve de algo salir distinto al azar?** Mundos en que al azar le va mejor con parásitos que sin ellos. **Predigo** que la mayoría. En el ensayo, 29 de 30.

**Potencia:** con 240 mundos, 90 % en cada una si la proporción real es de 62 de cada 100.

| 1 | 2 | 3 | Lectura |
|---|---|---|---|
| Gana la mezcla | Pierde el azar | Sí | Salir distinto ayuda, pero no basta: importa heredar trozos que funcionan |
| Gana la mezcla | Pierde el azar | No se ve | No veo que salir distinto al azar sirva de nada |
| Gana la mezcla | Gana o no se ve | Cualquiera | Salir distinto puede bastar, y la mezcla lo hace mejor |
| No gana | Cualquiera | Cualquiera | No veo que importe lo que se hereda |

**Secundarias, sin umbral:** lo mismo con los agresivos y sin parásitos, y a los 250, 500 y 3.000 ticks.

## Límites conocidos

- **La mezcla también gana al azar sin parásitos.** Romper programas es malo en cualquier mundo. La primera prueba no dice que heredar trozos buenos sirva *contra* los parásitos, solo que hace barato salir distinto.
- El azar solo iguala cuántas instrucciones cambian y dónde. Una al azar es más rara en el mundo que una prestada, así que sus hijos se parecen aún menos a los demás.
- Una sola dosis. Con menos cambios al azar podría compensar.

## Ejecución

En GitHub Actions, con la tarea `.github/workflows/worlds.yml`.

```sh
seq 132001 132300 | xargs -P 4 -L 1 node --max-old-space-size=256 experiments/132-distintos-al-azar/run.ts
node experiments/132-distintos-al-azar/analyze.ts
```
