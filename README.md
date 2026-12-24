# vidaIA

Ecosistema de vida artificial: organismos cuyo genoma es un programa compiten por energía, se reproducen y mutan. Las simulaciones son deterministas.

- Diseño: `docs/superpowers/specs/2026-12-21-ecosistema-v1-design.md`
- Experimentos: `experiments/`

## Uso

Requiere Node 24 o posterior. `npm install` solo hace falta para comprobar tipos.

```sh
# Simular. La carpeta de salida debe estar vacía o no existir.
node src/cli.ts run --config experiments/baseline.json --seed 1 --ticks 100000 --out runs/demo

# Enfrentar a los supervivientes con el ancestro, sin mutación
node src/cli.ts compete --config experiments/baseline.json --seed 1 --ticks 10000 --a runs/demo/organisms.jsonl --b ancestor

# Leer un genoma: el id sale de organisms.jsonl
node src/cli.ts disasm --file runs/demo/organisms.jsonl --id 12345
```

`run` admite `--sample-every N` (100 por defecto), `--dump-every N` y `--no-mutation`. Escribe:

- `run.json`: configuración efectiva, semilla y ticks.
- `metrics.csv`: una fila por muestra. Nacimientos, muertes y flujos de energía son acumulados.
- `organisms.jsonl`: organismos vivos al final, con su genoma en hexadecimal.

## Visor

```sh
npm run viewer                  # y abrir http://127.0.0.1:4173/
npm run viewer -- --port 5000   # si el puerto está ocupado
```

Ejecuta en el navegador los mismos mundos que los experimentos: con la misma semilla y el mismo fundador, el resultado es idéntico. Una criatura se dibuja como ladrona si al menos el 5 % de la energía que ha ganado en su vida viene de robar.

Rueda para acercar, arrastrar para moverse, clic para elegir una criatura, espacio para pausar y punto para avanzar un tick. Ir a un tick anterior recalcula el mundo desde el principio.

También repite los enfrentamientos del experimento 016, si `runs/016/` y `runs/001/` están en el disco (no se guardan en git). Ahí los ladrones de prueba se dibujan como ladrones desde que llegan.

Diseño: `docs/superpowers/specs/2026-12-22-visor-design.md`

## Bitácora pública

```sh
npm run site   # la construye en site/dist y la enseña en http://127.0.0.1:4174/
```

Cada experimento necesita su resumen en `site/entries.ts`; los tests avisan si falta.

`SITE_CODE_URL=https://… npm run site` añade un enlace al código. Las palabras de `.private-words`, un archivo que git ignora, no pueden aparecer en lo que se publica.

La copia pública del código sale de `git ls-files | node site/public.ts CARPETA`. `site/publish.sh DUEÑO/REPOSITORIO "mensaje"` la sube junto con la bitácora, si pasan los tests y la comprobación de datos privados. Empieza sin el historial de trabajo, así que las fechas de las predicciones anteriores a la publicación no se pueden comprobar en ella. Para construir la bitácora hacen falta los datos de `runs/016/` y `runs/001/`, que se generan con esos experimentos.


## Desarrollo

```sh
npm test
npm run typecheck
npm run accept -- selection --seed 1   # criterios de aceptación, una semilla por proceso
```

## Licencia

MIT. Ver `LICENSE`.
