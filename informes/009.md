# 009: ¿Falta descubrir el robo?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

Los ladrones invaden casi siempre (003, 005), pero solo surgen en 7 de 120 mundos (004, 008). Si el freno es que la mutación adecuada tarda en aparecer, mutar más deprisa debe dar más mundos ladrones. Hasta ahora solo se ha observado; aquí se interviene.

## Diseño

- **Tratamiento:** 80 mundos nuevos (semillas 6001 a 6080), `baseline` con las cuatro tasas de mutación multiplicadas por 4, hasta 200.000 ticks.
- **Control:** los 120 mundos `baseline` del 004 y el 008, cortados en 200.000 ticks. Ya se conocen: 6 de 120 son ladrones. Se usan todos para no elegir el grupo que más convenga.

**Mundo ladrón:** alguna ventana de 20.000 ticks con robo ≥ 5 %, como en el 004 y el 008.

## Medida y criterio

**Principal:** proporción de mundos ladrones, prueba exacta de Fisher bilateral, umbral p < 0,05. **Predigo** más con mutación ×4.

| Resultado | Conclusión |
|---|---|
| Más ladrones, p < 0,05 | Apoya que el freno es el descubrimiento |
| Menos ladrones, p < 0,05 | Refutada |
| Sin diferencia significativa | No concluyente. Si la proporción es igual o menor que la del control, va contra la predicción |

**Comprobación de que el robo es útil:** más mutación también deja más ataques inútiles. En cada mundo que siga robando al final (≥ 5 % en la última ventana), 20 competiciones de 10.000 ticks contra sus copias desarmadas, sin mutación, como en el 002. Cuenta como adaptativo con 15 victorias o más de 20 (p < 0,05). Si menos de la mitad lo son, un resultado principal positivo no se interpretará como descubrimiento.

## Límites conocidos

- El control no es simultáneo y su resultado se conoce. El simulador no ha cambiado y es determinista, así que solo queda el azar de las semillas.
- Mutar más cambia también otras cosas: carga de mutaciones dañinas, longitud de los genomas, ritmo del resto de la evolución. Un aumento es compatible con más descubrimiento, pero no identifica qué mutación faltaba.
- Con 80 mundos se detecta bien un efecto grande (del 5 % al 20 %), no uno de ×2.

## Piloto

Semillas 9001 a 9003, 30.000 ticks. Con ×4 sobreviven entre 1.098 y 1.351 organismos, frente a 1.362 con ×1 (una semilla). Solo se miraron población, longitud y tiempo, no el robo.

## Ejecución

```sh
seq 6001 6080 | xargs -P 3 -L 1 node --max-old-space-size=256 experiments/009-mutacion/run.ts
node experiments/009-mutacion/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Los 80 mundos llegaron a 200.000 ticks sin extinciones. Datos en `results.json`.

- **Principal:** 10 de 80 mundos ladrones (12,5 %) frente a 6 de 120 (5 %), p = 0,066. No significativo.
- **Persistencia:** 9 de los 10 siguen robando al final. El 6066 baja al 4 %.
- **Utilidad del robo:** en 5 de los 9 los ladrones ganan a sus copias desarmadas (16 a 20 victorias de 20). En los otros 4 (6009, 6040, 6051 y 6063) ganan entre 5 y 11, pese a obtener robando entre el 14 % y el 16 % de la energía.

## Conclusión

**No concluyente.** La diferencia va en el sentido predicho, pero no alcanza el umbral. No se añaden semillas a esta prueba: ampliar hasta que salga significativo invalidaría el valor p. El 010 la repite desde cero, con más mundos y control simultáneo.

**Sorpresa:** un mundo puede robar mucho sin que robar dé ventaja frente a no hacerlo. En el 002 los tres mundos estudiados ganaban siempre. No sé todavía por qué ocurre.

### Corrección posterior

El recuento de "robo adaptativo" no es válido: la competición empezaba en un mundo casi vacío y no veía la ventaja de robar. Medido en su sitio (011), robar compensa en los 42 mundos del 010 que seguían robando. El recuento de mundos ladrones y su contraste no cambian.
