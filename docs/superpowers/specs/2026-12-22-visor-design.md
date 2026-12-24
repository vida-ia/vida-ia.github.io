# Visor v1: diseño

Estado: aprobada por la persona responsable el 2026-12-22.

## Intención

Quince experimentos se han leído solo en tablas. El visor deja ver un mundo real de vidaIA como si fuera un juego de pixel art: quién come, quién roba y cómo se extienden los ladrones. Sirve para disfrutarlo y para encontrar comportamientos que las métricas no miden.

La idea de representarlo como un juego es de la persona responsable.

## Objetivos

1. Ver en movimiento cualquier mundo reproducible: la misma semilla enseña exactamente lo que ocurrió en el experimento.
2. Reconocer a los ladrones por lo que hacen, no por los genes que llevan. El 014 mostró que no es lo mismo.
3. Poder seguir a un organismo concreto y leer su programa.

**Fuera de la v1:** jugar o intervenir en el mundo, sonido, publicar en internet, grabar vídeo, móvil, y los dibujos de PixelLab.

**Sería un fracaso:** que el visor altere la simulación, que lo que enseña no coincida con el experimento, o que sea bonito pero no se distinga quién roba.

## Enfoques considerados

| Enfoque | A favor | En contra |
|---|---|---|
| **Simular en el navegador (elegido)** | Cualquier semilla, sin grabaciones, reutiliza `src/sim/` sin copiarlo | Para avanzar mucho hay que calcular; retroceder obliga a empezar de nuevo |
| Grabar y reproducir | Se puede ir a cualquier momento | Archivos grandes y solo sirve lo que se grabó antes |
| Motor de juegos (Phaser, Godot) | Animación y cámara ya hechas | Dependencia nueva para pintar una cuadrícula |

## Qué se ve

```
┌──────────────────────────────────────────┬───────────────────┐
│                                          │ Mundo 13006       │
│                                          │ tick 14.200       │
│              el mundo                    │ vivos 1.204       │
│      (comida, criaturas, robos)          │ robo 6,1 %        │
│                                          │ ▁▁▂▃▅▆ robo       │
│                                          ├───────────────────┤
│                                          │ Criatura 48.112   │
│                                          │ energía 340       │
│                                          │ generación 61     │
│                                          │ robado 1.215      │
│                                          │ programa:         │
│                                          │ ▸ 4: SENSE_ORG …  │
├──────────────────────────────────────────┴───────────────────┤
│ ▶ pausa · un tick · velocidad 1× 10× 100× máx · ir al tick … │
└──────────────────────────────────────────────────────────────┘
```

- **Terreno:** cada celda se tiñe según su comida.
- **Criaturas:** dibujos de 8 × 8 píxeles definidos en código. El tamaño aparente crece con la energía en escala logarítmica, porque algunas acumulan miles de unidades.
- **Conducta:** cada criatura se clasifica por la energía que ha ganado en su vida. **Ladrona** si al menos el 5 % procede de robar, **pacífica** si no. Una criatura que aún no ha ganado nada se muestra como **recién nacida**. El 5 % es el umbral ya usado para los mundos; aplicarlo a individuos es una decisión del visor, no un resultado.
- **Diferencia sin depender del color:** ladronas y pacíficas tienen silueta distinta.
- **Robos:** un destello entre atacante y víctima cuando el ataque quita energía. Solo se dibuja a 1× y a 10×; más rápido sería ruido.
- **Alejado,** cada criatura es un punto de color. **De cerca,** se ve el dibujo.

## Controles

- Pausa, avance de un tick, velocidad (1× son 10 ticks por segundo) e "ir al tick N".
- Zoom con la rueda, arrastrar para moverse y clic para elegir una criatura. Si muere, el panel lo dice y conserva sus últimos datos.
- Atajos: espacio para pausar, punto para avanzar un tick.
- Selector de escenas y campo para cualquier semilla. "Ir al tick" hacia atrás reinicia el mundo y vuelve a calcular.

**Escenas iniciales,** en un archivo de datos:

| Escena | Mundo | Qué enseña |
|---|---|---|
| Nace el robo | 13006, fundador `sighted` | Nadie roba al nacer; en los primeros 20.000 ticks el robo ya es el 8,7 % de la energía ganada |
| Mundo sin robo | 14004, fundador `plain` | Para comparar: nunca pasó del 0,1 % de robo en 100.000 ticks |
| Ladrones desde el inicio | 15001, fundador `armed` | Cómo es un mundo de ladrones |

Una escena es una semilla, un fundador (`ancestor`, `plain`, `sighted` o `armed`) y cambios opcionales sobre `baseline.json`.

## Arquitectura

```
src/sim/            simulación pura; gana un observador opcional
src/viewer/
  server.ts         servidor local: archivos y TypeScript sin tipos
  scenes.ts         lista de escenas
  worker.ts         Web Worker: simula y publica instantáneas
  tracker.ts        robos y comida por criatura; clasificación
  view.ts           lienzo: cámara, terreno, criaturas, destellos
  page.ts           controles y panel
  index.html, style.css
```

- **Observador.** `World` acepta una función opcional que recibe cada comida y cada ataque con su resultado. Es el único cambio en `src/sim/`. No consume azar ni modifica nada; sin observador, el recorrido es el actual.
- **Worker.** La simulación corre fuera del hilo de la página, para que los controles respondan mientras avanza deprisa. Envía instantáneas como arrays numéricos, como mucho una por fotograma. El genoma y los registros solo se envían para la criatura elegida.
- **Servidor.** `npm run viewer` abre un servidor en `127.0.0.1` y muestra la dirección. Quita los tipos con `stripTypeScriptTypes` de Node 24 y sirve solo las carpetas que necesita; cualquier otra ruta devuelve 404, incluidos los intentos de salir con `..`.
- **Escenario compartido.** `experiments/stocked.ts` y `experiments/founders.ts` pasan a usarse también desde el visor. Se importan donde están, sin duplicarlos.

**Riesgo conocido:** `stripTypeScriptTypes` es experimental en Node y puede cambiar. Si ocurre, solo afecta a `server.ts`, y la alternativa es emitir JavaScript con `tsc`, que ya está instalado.

## Rendimiento

En Node, un mundo avanza a unos 3.000 ticks por segundo. Al máximo, llegar al tick 20.000 debería costar menos de 15 segundos en Chrome. Mientras calcula se ve el progreso y se puede cancelar.

## Dibujos y PixelLab

Los dibujos viven en un solo módulo que devuelve una imagen por tipo de criatura. Cambiarlos por otros de PixelLab sería sustituir esa imagen. Se decide después de ver la v1.

## Errores

- Semilla o tick no válidos: mensaje junto al campo, y el mundo actual sigue.
- Mundo extinguido: se detiene y lo dice.
- Fallo en el worker: se muestra el mensaje en la página, no solo en la consola.
- Puerto ocupado: el servidor lo indica y admite otro con `--port`.

## Pruebas

1. Con y sin observador, el mismo mundo da los mismos totales y organismos.
2. La suma de lo comido y lo robado según el observador coincide con `world.totals`.
3. La clasificación respeta el umbral, incluidos los casos sin ganancias.
4. El servidor entrega el simulador sin tipos y rechaza rutas ajenas.
5. El JavaScript servido produce los mismos totales que el TypeScript original.
6. En Chrome, a mano: las tres escenas, elegir una criatura, velocidad máxima y reinicio.

## Criterios de aceptación

1. En la escena 13006, el tick 20.000 coincide con `runs/013/13006.json` en población, comida y robo.
2. A 1× y a 10× la animación es fluida en el portátil de la persona responsable.
3. La persona responsable distingue a los ladrones sin leer la leyenda dos veces.
4. Ninguna dependencia nueva, y los experimentos anteriores siguen dando lo mismo.

## Decisiones mías, a revisar

- El visor solo muestra; no se puede tocar el mundo. Intervenir (soltar ladrones, quitar comida) sería una v2 natural.
- Es local. Publicarlo queda fuera hasta que la persona responsable lo pida.
- Interfaz en español, sin sistema de traducciones.
- Para el aspecto se usará la skill `impeccable`, porque es interfaz de producto.

## Ampliación: enfrentamientos (2026-12-22, pedida por la persona responsable)

Para el experimento 017, el visor enseña también los desafíos del 016: una población de residentes sin ataque y, en el tick 2.000, la llegada de los ladrones de 2030.

- **Mismo código que el experimento:** `experiments/challenge.ts` se divide en `residentWorld` y `releaseThieves`, y ambos lo usan.
- **Selección:** pareja (16001 a 16060) y población (con pasado de robo o sin él). Siempre la primera de las seis semillas del experimento.
- **Dibujo:** en un enfrentamiento, los ladrones liberados se dibujan como ladrones desde el principio, porque aquí se sabe quiénes son. El resto son residentes.
- **Arranque:** el visor calcula hasta el tick 1.990 y sigue desde ahí, para ver la llegada.
- **Datos:** el servidor entrega además `runs/016/*.jsonl` y `runs/001/baseline-2030.jsonl`. Si faltan, un mensaje lo explica y la página sigue funcionando.
- **Aceptación:** en el tick 3.000, los residentes que quedan coinciden con los guardados en `runs/016`.
