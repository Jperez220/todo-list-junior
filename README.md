# TODO List (Prueba Junior)

Aplicación web sencilla de TODO List con:
- Backend: NodeJS + Express (API RESTful)
- Frontend: HTML + CSS + JavaScript
- Persistencia: Arreglo en memoria (sin base de datos)

## Requisitos
- Node.js 18+ (recomendado)

## Instalación

```bash
npm install
```

## Ejecución

```bash
npm start
```

Abrir en el navegador:
- http://localhost:3000

## Endpoints (API)
- GET    /tasks        -> obtener todas las tareas
- POST   /tasks        -> crear tarea (title, description)
- PUT    /tasks/:id    -> actualizar tarea (title/description/completed)
- DELETE /tasks/:id    -> eliminar tarea

## Notas
- Las tareas se guardan en memoria, por lo que al reiniciar el servidor se pierden.
