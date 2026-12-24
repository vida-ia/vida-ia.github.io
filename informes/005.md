# 005: ¿Se cierra la ventana para hacerse ladrón?

Prerregistro. Todo lo que hay antes de "Resultados" se fija y se commitea antes de ejecutar.

## Pregunta

En el 004 no surgió ningún mundo ladrón después del tick 120.000. ¿Añadir un ataque ayuda menos a los organismos viejos que a los jóvenes?

## Diseño

Los 36 mundos del 004 que nunca fueron ladrones, con sus poblaciones guardadas a los 50.000 ticks (jóvenes) y a los 500.000 (viejas). Método de invasión del 003: 5 % de invasores en una población asentada, 10.000 ticks sin mutación.

**Parte A, acceso.** Los invasores son los propios residentes con **una** instrucción insertada en una posición al azar:

- `ATTACK` con un registro al azar, o
- `NOP` en su lugar, como control: desplaza el programa igual, pero no hace nada.

Cuatro semillas (1 a 4) por mundo, edad y tipo: unos 240 mutantes de cada tipo por mundo y edad.

**Parte B, viabilidad.** Invasores de 2030, armados y desarmados, contra las poblaciones viejas. Semillas 1 y 2. Se elige 2030 porque en el 003 fue el linaje cuyo éxito dependía del robo.

## Medida y criterio

Dos contrastes principales, binomial bilateral sobre 36 mundos, umbral p < 0,025:

1. **Parte A:** ventaja de atacar = cuota media con `ATTACK` menos cuota media con `NOP`. Se cuenta en cuántos mundos es mayor en los jóvenes que en los viejos.
2. **Parte B:** en cuántos mundos llega más lejos 2030 armado que desarmado.

**Predigo:**

- Parte A: la ventaja es mayor en los jóvenes (la ventana se cierra).
- Parte B: los ladrones ya hechos siguen invadiendo a los viejos. El robo sigue siendo viable; lo que se pierde es el camino.

| Parte A | Conclusión |
|---|---|
| Mayor en jóvenes, p < 0,025 | Apoya la ventana por acceso |
| Mayor en viejos, p < 0,025 | Refutada |
| Sin diferencia significativa | No concluyente: la ventana necesita otra explicación, o la prueba no llega a verla |

**Descriptivo:** `ATTACK` contra `NOP` en cada edad, y cuántas invasiones con `ATTACK` superan el 50 %.

## Límites conocidos

- Solo se prueban inserciones de una instrucción. El robo puede necesitar varias mutaciones o surgir por otras vías.
- Los 36 mundos se eligieron porque nunca tuvieron ladrones: quizá los jóvenes de estos mundos ya eran malos candidatos. Eso juega en contra de la predicción de la parte A.

## Ejecución

```sh
node experiments/005-ventana/run.ts --list | xargs -P 6 -L 1 node experiments/005-ventana/run.ts
node experiments/005-ventana/analyze.ts
```

## Resultados

Ejecutado el 2026-12-22. Datos en `results.json`.

**Parte A, acceso: no concluyente.** La ventaja de atacar es mayor en los jóvenes en 14 de 35 mundos (p = 0,31). La dirección es incluso la contraria a la prevista.

| Descriptivo | Jóvenes | Viejos |
|---|---|---|
| Cuota media con `ATTACK` | 0,65 % | 0,40 % |
| Cuota media con `NOP` | 0,80 % | 0,62 % |
| Mundos en que `ATTACK` supera a `NOP` | 6 de 34 (p = 0,0002) | 2 de 21 (p = 0,0002) |
| Invasiones que superan el 50 % | 0 de 144 | 0 de 144 |

**Parte B, viabilidad: predicción apoyada.** 2030 armado llega más lejos que desarmado en 36 de 36 mundos viejos (p = 3 × 10⁻¹¹), con cuotas medianas del 100 % y el 0,2 %.

## Conclusión

- El robo sigue siendo viable a los 500.000 ticks. Los mundos viejos no son resistentes a los ladrones, solo no los producen.
- Insertar un `ATTACK` al azar **perjudica de media a cualquier edad**. En estos mundos no se ve un camino de un solo paso, ni en jóvenes ni en viejos.
- Mi explicación de por qué se cierra la ventana no recibe apoyo. La ventana observada en el 004 sigue sin explicar.

**Límite:** los 36 mundos son justo los que nunca dieron ladrones. Puede que el camino existiera solo en los otros cuatro.

La lectura más sencilla es que hacerse ladrón exige varios cambios coordinados. Se examina en el 006 reconstruyendo el linaje de los cuatro casos reales.
