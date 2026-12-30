# Bruma · Café de Costa Rica

[Ver la experiencia](https://djimenezcr07.github.io/bruma-cafe/)

Demo de portafolio con Three.js, GSAP y carrito simulado. Arrastrá la bolsa para girarla o usá el botón para ver el reverso. Cambiá de origen con las miniaturas, las flechas del teclado o deslizando sobre el fondo.

## Desarrollo

Con Node 24, desde src ejecutá npm ci y npm run build. El archivo ../outputs/Bruma.html funciona sin servidor. Para actualizar GitHub Pages, copiá ese archivo a docs/index.html y subí el cambio a main. Para probar con Edge ejecutá npm test desde src.

La escena usa paneles paramétricos, pliegues y sellos para el empaque, granos con surco central, iluminación y texturas locales. El sitio ofrece una vista alternativa cuando WebGL 2 no está disponible. Los precios y perfiles de taza son ilustrativos.

## La finca

El desplazamiento nativo controla una cámara en perspectiva sobre un sendero curvo. El terreno y la baranda se generan en Three.js. Los cafetos son superficies curvas instanciadas con textura y el paisaje lejano es una panorámica. Con movimiento reducido o sin WebGL 2 se mantiene una vista fija. El enlace a la preparación permite saltar el recorrido.
