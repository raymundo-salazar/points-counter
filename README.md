# points-counter

Aplicación local para registrar participantes, llevar el marcador de una partida y usar temporizadores reutilizables.

## Desarrollo

```bash
npm install
npm run dev
```

## Validación

```bash
npm run lint
npm run test
npm run build
```

## Funcionalidades

- Registro y edición de participantes con nombre, color e identificador único.
- Persistencia de participantes y puntajes en `localStorage`.
- Marcador ordenado automáticamente de mayor a menor puntuación.
- Pantalla dedicada para sumar o restar 5 y 10 puntos.
- Cierre de partida con tabla de resultados y limpieza completa.
- Temporizador oscuro con horas, minutos y segundos, presets únicos y estados visuales de advertencia.
- Diseño responsive para móvil y escritorio, sin dependencia de backend.
