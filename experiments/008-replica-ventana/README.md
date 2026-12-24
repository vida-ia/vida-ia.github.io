# 008: ¿Existe de verdad la ventana temprana?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 004, los 4 mundos ladrones surgieron antes del tick 120.000 y ninguno después. Son pocos casos y la idea nació de esos mismos datos. ¿Se repite con mundos nuevos?

## Diseño

80 mundos `baseline` nuevos (semillas 5001 a 5080), con el mismo método que el 004, hasta 500.000 ticks.

**Surgimiento:** primera ventana de 20.000 ticks con robo ≥ 5 %.

## Medida y criterio

**Principal:** surgimientos en la primera mitad (hasta 240.000) frente a la segunda (240.000 a 500.000). Con ritmo constante y pocos mundos ya convertidos, tocaría a la primera el 48 %. Prueba binomial bilateral contra 0,5, umbral p < 0,05. Exige al menos 6 surgimientos.

**Predigo** que habrá más en la primera mitad. Con el ritmo del 004 se esperan unos 8 en total.

| Resultado | Conclusión |
|---|---|
| Más en la primera mitad, p < 0,05 | La ventana es real |
| Más en la segunda, p < 0,05 | Refutada |
| Sin diferencia significativa | No concluyente. Si la segunda mitad iguala o supera a la primera, la ventana del 004 fue probablemente casualidad |

**Secundario, descriptivo:** cuántos mundos que llegan a robar siguen robando al final, y el total de surgimientos sumando el 004.

## Ejecución

```sh
seq 5001 5080 | xargs -P 6 -L 1 node experiments/008-replica-ventana/run.ts
node experiments/008-replica-ventana/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Los 80 mundos llegaron a 500.000 ticks sin extinciones. Datos en `results.json`.

El sistema detuvo la primera tanda por falta de memoria, con 12 mundos terminados. Se reanudó con `-P 3` y `--max-old-space-size=256`. No afecta a los resultados: cada mundo depende solo de su semilla.

- **Principal:** 3 surgimientos, 2 en la primera mitad y 1 en la segunda, p = 1. No se alcanza el mínimo de 6.
- **Momento:** ticks 160.000 (5015), 200.000 (5017) y 320.000 (5022). Ninguno antes de 120.000, donde cayeron los 4 del 004.
- **Persistencia:** los 3 roban al final (7 %, 10 % y 18 %). El 5015 bajó del 5 % durante dos ventanas y se recuperó.
- **Total con el 004:** 7 de 120 mundos, un 5,8 % (intervalo de Wilson al 95 %: 2,9 % a 11,6 %).

## Conclusión

**No concluyente según el criterio fijado, y la predicción no recibe apoyo.** Se esperaban unos 8 surgimientos y hubo 3, muy pocos para comparar mitades.

La versión fuerte de la idea, que después del tick 120.000 ya no surgen ladrones, **queda descartada**: los tres surgieron después. Una ventaja temprana más suave sigue siendo posible.

**Comprobación posterior, no prerregistrada:** antes de 120.000 hubo 4 de 40 mundos en el 004 y 0 de 80 aquí (Fisher, p = 0,011). La simulación es la misma, así que lo más sencillo es que el 004 tuviera una racha. No se debe leer como un efecto: la comparación se eligió después de ver los datos.
