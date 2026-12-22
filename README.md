# Toru

App web de misiones diarias con estética de videojuego oscuro. Proyecto de aprendizaje y portafolio: creas misiones con repetición, regla de puntos y fecha límite opcional; se guardan en el navegador.

Hasta la **Fase 4** puedes crear varias misiones, verlas en tarjetas y recuperarlas al recargar la página (`localStorage`). Dentro de cada misión puedes agregar y completar sub-tareas (con fecha límite opcional), con barra de progreso y puntos automáticos.

**En vivo:** [https://jhonson018.github.io/toruv2/](https://jhonson018.github.io/toruv2/)

## Stack (v1)

- HTML, CSS y JavaScript puro (sin frameworks)
- Datos en `localStorage` del navegador
- Publicación en GitHub Pages

## Cómo abrirlo en local

1. Abre la carpeta del proyecto.
2. Sirve los archivos con un servidor estático simple, por ejemplo:

```bash
npx serve .
```

3. Entra a la URL que te muestre la terminal (suele ser `http://localhost:3000`).

También puedes abrir `index.html` directo en el navegador; un servidor local evita líos con rutas y caché.
