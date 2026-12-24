# 011: ¿Hay robo que no sirve, o lo medía mal?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 010, 12 de los 24 mundos ×4 que seguían robando no ganaron a sus copias desarmadas, frente a 1 de 18 con mutación normal. ¿Es robo inútil o un defecto de la competición?

La competición usada hasta ahora empieza con 100 organismos repartidos en un mundo vacío, sin mutación. Mide sobre todo quién coloniza mejor, y robar exige tener vecinos.

## Diseño

**Duelo en su sitio** (`experiments/duel.ts`): se restaura la población final de cada mundo, con sus posiciones y su energía. Tras 1.000 ticks, se desarma a una mitad al azar y se reinicia el programa de todos. Pasados 10.000 ticks se cuenta qué parte de la población desciende de la mitad armada. Se mantiene la mutación propia de cada mundo (×4 o ×1).

- **Mundos:** los 42 del 010 con robo ≥ 5 % en la última ventana, 24 de ×4 y 18 de ×1.
- **Prueba:** 12 duelos por mundo (semillas 1 a 12). El robo es adaptativo si la mitad armada gana 10 o más (p = 0,039), y perjudicial si gana 2 o menos.
- **Control neutral:** 4 duelos por mundo (semillas 101 a 104) sin desarmar a nadie, 168 en total.

## Medida y criterio

**Validez:** el control neutral no debe diferir del 50 % (binomial bilateral, p ≥ 0,05), y al menos 14 de los 17 mundos ×1 que eran adaptativos deben seguir siéndolo. Si falla algo, el experimento no es interpretable.

**Principal:** de los 12 mundos ×4 que no eran adaptativos, cuántos lo son en su sitio. **Predigo** 9 o más.

| Resultado | Conclusión |
|---|---|
| 9 o más de 12 | El robo inútil era un defecto de la medida |
| 3 o menos de 12 | El robo inútil es real |
| Entre 4 y 8 | Mezcla: hay de los dos casos |

**Secundaria:** mundos adaptativos con ×4 y con ×1 en su sitio, prueba de Fisher.

## Límites conocidos

- Los volcados no guardan la comida del suelo ni los registros. Los 1.000 ticks iniciales lo compensan en parte.
- Cambian a la vez la densidad, la energía inicial y la mutación. Si el resultado cambia, no se sabrá cuál de las tres importaba.
- Se mide la ventaja de estar armado cuando la mitad lo está, no a cualquier frecuencia.

## Piloto

Con mundos que no entran en la prueba (2011, 2030 y 2038 del 001; 6031 y 6053 del 009, todos ya adaptativos), la mitad armada ganó los 30 duelos de 10.000 ticks. El control neutral dio entre 0,46 y 0,55. La predicción se escribió después de ver este piloto.

## Ejecución

```sh
node experiments/011-duelo-en-su-sitio/run.ts --list |
  xargs -P 4 -L 1 node --max-old-space-size=256 experiments/011-duelo-en-su-sitio/run.ts
node experiments/011-duelo-en-su-sitio/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Datos en `results.json`.

- **Validez:** correcta. El control neutral gana 87 de 165 duelos decididos (p = 0,53), y los 17 mundos ×1 ya adaptativos lo siguen siendo.
- **Principal:** los 12 mundos ×4 dudosos son adaptativos en su sitio. En ninguno es perjudicial.
- **Secundaria:** 24 de 24 con ×4 y 18 de 18 con ×1, p = 1. La mitad armada gana los 504 duelos.
- **Tamaño:** la cuota mediana de los armados va del 54 % (10011) al 100 %.

## Conclusión

**Predicción cumplida: el robo inútil era un defecto de la medida.** En los 42 mundos del 010 que seguían robando, estar armado da ventaja en su propia población.

La diferencia entre ×4 y ×1 que vi en el 010, 12 de 24 frente a 17 de 18, no refleja robo sin utilidad. No se sabe si lo que ocultaba la ventaja era la densidad, la energía inicial o la falta de mutación.

**Efecto en los experimentos anteriores:**

- **009 y 010:** sus recuentos de "robo adaptativo" no son válidos. Los de mundos ladrones no cambian.
- **002, 003 y 005 B:** los armados ganaron pese a una prueba poco sensible. Se mantienen.
- **005 A:** encontró que un `ATTACK` suelto perjudica, con poblaciones resembradas. Es el resultado que más convendría repetir en su sitio.
