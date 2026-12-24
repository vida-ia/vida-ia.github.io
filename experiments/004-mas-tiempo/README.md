# 004: Con más tiempo, ¿surgen ladrones en más mundos?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

Los ladrones pueden invadir (003), pero a los 100.000 ticks solo 3 de 40 mundos los tenían (001). Si lo que falta es que aparezca la mutación, dar más tiempo debe aumentar el número de mundos ladrones, y los que lleguen a serlo deberían seguir siéndolo.

## Diseño

Los mismos 40 mundos `baseline` del 001 (semillas 2001 a 2040), ahora hasta 500.000 ticks. Al ser deterministas, los primeros 100.000 deben coincidir exactamente con el 001; el script lo comprueba y se detiene si no es así. Lo que ocurre después no se ha visto.

**Mundo ladrón:** robo ≥ 5 % en una ventana de 20.000 ticks, el mismo umbral que en el 001.

## Medida y criterio

1. **Principal:** mundos ladrones en la última ventana (480.000-500.000) frente a la de 80.000-100.000. Prueba binomial bilateral sobre los mundos que cambian de estado (McNemar exacta), umbral p < 0,05. Son necesarios al menos 6 cambios, todos en el mismo sentido.
2. **Persistencia, descriptiva:** de los mundos que alguna vez son ladrones, cuántos lo son al final.

**Predigo** que aumentan. Con un ritmo constante de 3 de 40 por cada 100.000 ticks y sin pérdidas, se esperan unos 13 de 40 al final.

| Resultado | Conclusión |
|---|---|
| Aumento significativo | Apoya que el freno es la aparición |
| Sin cambio significativo | No concluyente; si quedan 3 o menos, va contra la predicción |
| Descenso significativo | Refutada: el robo es pasajero |

Un mundo extinguido cuenta como no ladrón y se informa.

## Límites conocidos

- Más tiempo también deja evolucionar todo lo demás. Un aumento es compatible con que antes haga falta otra adaptación, no solo la mutación de atacar.
- El umbral del 5 % es arbitrario. Se informa también de la mediana de robo.

## Ejecución

```sh
seq 2001 2040 | xargs -P 6 -L 1 node experiments/004-mas-tiempo/run.ts
node experiments/004-mas-tiempo/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Sin extinciones, y los primeros 100.000 ticks reproducen exactamente el 001. Datos en `results.json`.

- **Mundos ladrones:** 3 de 40 a los 100.000 ticks y 4 de 40 a los 500.000. Un solo cambio, p = 1.
- **Persistencia:** los 4 que lo fueron alguna vez (2011, 2017, 2030 y 2038) lo son al final, con entre el 11 % y el 16 % de robo.
- **Momento:** todos cruzaron el umbral antes del tick 120.000. En los 380.000 restantes no surgió ninguno.
- **Robo residual:** la mediana sube hasta el 0,34 % hacia el tick 120.000 y baja al 0,09 % al final.

## Conclusión

**La predicción falla.** Esperaba unos 13 mundos ladrones y hubo 4. El contraste no es significativo y, según el criterio fijado, no es concluyente sobre un aumento pequeño; pero el modelo de ritmo constante no encaja. Con 3 de cada 40 por 100.000 ticks, la probabilidad de que en los 37 mundos restantes surgiera uno o ninguno en 400.000 ticks es de alrededor del 0,01 %.

El robo, una vez establecido, dura. Lo que cambia es la facilidad para empezar.

**Hipótesis nueva, sugerida por estos datos:** hay una ventana temprana. A medida que los genomas se especializan en no robar, añadirles un ataque deja de ayudar. La pone a prueba el experimento 005.

### Corrección posterior

El 0,01 % de arriba exagera: trata como conocido un ritmo estimado con solo 3 casos. Una cuenta más justa toma los 4 casos como dados: si el ritmo fuera constante, que todos cayeran antes del tick 120.000 de 500.000 tendría una probabilidad del 0,3 %. Es un indicio razonable, pero calculado después de ver los datos. La existencia de la ventana se pone a prueba con mundos nuevos en el 008.
