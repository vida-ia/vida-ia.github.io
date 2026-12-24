# 010: Réplica del efecto de la mutación

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 009, mutar cuatro veces más rápido dio 12,5 % de mundos ladrones frente a 5 %, p = 0,066. ¿Se confirma con mundos nuevos?

## Diseño

Dos grupos nuevos de 240 mundos, 200.000 ticks, ejecutados intercalados:

- **×4:** semillas 10001 a 10240, las cuatro tasas de mutación multiplicadas por 4.
- **×1:** semillas 11001 a 11240, `baseline`.

**Mundo ladrón:** alguna ventana de 20.000 ticks con robo ≥ 5 %, como en los anteriores.

Si las proporciones reales fueran 12,5 % y 5 %, la potencia sería del 80 %. Con 10 % y 5 % bajaría al 49 %. Los datos del 009 no entran en la prueba, y no se analiza nada hasta que terminen los 480 mundos.

## Medida y criterio

**Principal:** prueba exacta de Fisher bilateral, umbral p < 0,05. **Predigo** más mundos ladrones con ×4.

| Resultado | Conclusión |
|---|---|
| Más con ×4, p < 0,05 | Mutar más produce más ladrones; apoya que el freno es el descubrimiento |
| Menos con ×4, p < 0,05 | Refutada |
| Sin diferencia significativa | No concluyente; el efecto, si existe, es probablemente menor que el del 009 |

**Secundaria:** mundos con robo adaptativo en cada grupo, también con Fisher. Mismo método que el 009: robo ≥ 5 % en la última ventana y 15 victorias o más de 20 contra copias desarmadas. Si la principal es positiva y esta no va en el mismo sentido, el aumento se atribuirá a robo inútil y no a descubrimiento.

## Ejecución

```sh
for i in $(seq 1 240); do echo "4 $((10000 + i))"; echo "1 $((11000 + i))"; done |
  xargs -P 3 -L 1 node --max-old-space-size=256 experiments/010-replica-mutacion/run.ts
node experiments/010-replica-mutacion/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Los 480 mundos llegaron a 200.000 ticks sin extinciones. Datos en `results.json`.

| | ×4 | ×1 |
|---|---|---|
| Mundos ladrones | 30 de 240 (12,5 %) | 19 de 240 (7,9 %) |
| Siguen robando al final | 24 | 18 |
| Con robo adaptativo | 12 | 17 |

- **Principal:** p = 0,13. No significativo.
- **Secundaria:** p = 0,44, y en sentido contrario al de la principal.

## Conclusión

**No concluyente, y la hipótesis del descubrimiento no recibe apoyo.** El grupo ×4 repite el 12,5 % del 009, pero el control sube del 5 % al 7,9 %. Si mutar más produce más ladrones, el efecto es probablemente menor que el que sugería el 009. Además, no aparecen más mundos con robo útil: 12 frente a 17.

**Observación posterior, no prerregistrada:** entre los mundos que siguen robando, el robo es adaptativo en 12 de 24 con ×4 y en 17 de 18 con ×1 (Fisher, p = 0,002). El 009 apuntaba a lo mismo, con 5 de 9. Hay al menos dos explicaciones, y estos datos no las separan:

- Con más mutación, el robo se extiende o se mantiene sin dar ventaja.
- La competición mide peor en ×4: se hace sin mutación, con 50 genomas de poblaciones que evolucionaron con mucha y que quizá llevan más copias dañadas.

### Corrección posterior

El recuento de "robo adaptativo" no es válido: la competición empezaba en un mundo casi vacío y no veía la ventaja de robar. Medido en su sitio (011), robar compensa en los 42 mundos del 010 que seguían robando. El recuento de mundos ladrones y su contraste no cambian.
