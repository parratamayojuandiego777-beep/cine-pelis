/* ============================================================
   Cine-pelis — datos compartidos
   (lo usan index.html y compra.html)
   ============================================================ */

"use strict";

// Cartelera. Los "video" son clips de muestra publicos (verificados);
// reemplazalos por los trailers que quieras.
const PELICULAS = [
  {
    id: "interestelar",
    titulo: "Interestelar",
    genero: "ciencia ficción",
    anio: 2014,
    duracion: 169,
    calificacion: 8.7,
    sinopsis: "Un grupo de exploradores atraviesa un agujero de gusano en busca de un nuevo hogar para la humanidad.",
    video: "https://media.w3.org/2010/05/sintel/trailer.mp4",
    portada: "https://upload.wikimedia.org/wikipedia/en/b/bc/Interstellar_film_poster.jpg"
  },
  {
    id: "padrino",
    titulo: "El Padrino",
    genero: "drama",
    anio: 1972,
    duracion: 175,
    calificacion: 9.2,
    sinopsis: "La historia de la familia Corleone y el poder que cambia a un hombre dentro del mundo de la mafia.",
    video: "https://media.w3.org/2010/05/video/movie_300.mp4",
    portada: "https://upload.wikimedia.org/wikipedia/en/1/1c/Godfather_ver1.jpg"
  },
  {
    id: "parasitos",
    titulo: "Parasitos",
    genero: "thriller",
    anio: 2019,
    duracion: 132,
    calificacion: 8.5,
    sinopsis: "Dos familias opuestas se cruzan en una trama de engaños, clase y suspenso.",
    video: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    portada: "https://upload.wikimedia.org/wikipedia/en/5/53/Parasite_%282019_film%29.png"
  },
  {
    id: "spiderman",
    titulo: "Spider-Man: Sin Camino a Casa",
    genero: "acción",
    anio: 2021,
    duracion: 148,
    calificacion: 8.2,
    sinopsis: "Peter Parker pide ayuda al doctor Extraño y desata el multiverso con villanos de otros mundos.",
    video: "https://test-videos.co.uk/vids/jellyfish/mp4/h264/720/Jellyfish_720_10s_1MB.mp4",
    portada: "https://upload.wikimedia.org/wikipedia/en/0/00/Spider-Man_No_Way_Home_poster.jpg"
  },
  {
    id: "coco",
    titulo: "Coco",
    genero: "animación",
    anio: 2017,
    duracion: 105,
    calificacion: 8.4,
    sinopsis: "Miguel sueña con ser músico y viaja al mundo de los muertos para descubrir la verdad de su familia.",
    video: "https://media.w3.org/2010/05/bunny/trailer.mp4",
    portada: "https://upload.wikimedia.org/wikipedia/en/9/98/Coco_%282017_film%29_poster.jpg"
  },
  {
    id: "caballero",
    titulo: "El Caballero Oscuro",
    genero: "acción",
    anio: 2008,
    duracion: 152,
    calificacion: 9.0,
    sinopsis: "Batman enfrenta al Joker, un caos que pone a prueba los límites de la ciudad y de su heroísmo.",
    video: "https://www.w3schools.com/html/mov_bbb.mp4",
    portada: "https://upload.wikimedia.org/wikipedia/en/1/1c/The_Dark_Knight_%282008_film%29.jpg"
  },
  {
    id: "jurassic",
    titulo: "Jurassic Park",
    genero: "aventura",
    anio: 1993,
    duracion: 127,
    calificacion: 8.2,
    sinopsis: "Los dinosaurios cobran vida en un parque temático que se convierte en una pesadilla.",
    video: "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4",
    portada: "https://upload.wikimedia.org/wikipedia/en/e/e7/Jurassic_Park_poster.jpg"
  },
  {
    id: "lalaland",
    titulo: "La La Land",
    genero: "romance",
    anio: 2016,
    duracion: 128,
    calificacion: 8.0,
    sinopsis: "Una actriz y un músico se enamoran mientras persiguen sus sueños en Los Ángeles.",
    video: "https://www.w3schools.com/html/movie.mp4",
    portada: "https://upload.wikimedia.org/wikipedia/en/a/ab/La_La_Land_%28film%29.png"
  }
];

/* ---- opciones de compra (compra.html) ---- */

const PRECIO_BOLETO = 75;

const HORAS = ["15:00", "17:30", "20:00", "22:00"];

const COMIDAS = [
  { id: "pal-gr", nombre: "palomitas grandes", precio: 60 },
  { id: "pal-me", nombre: "palomitas medianas", precio: 40 },
  { id: "refresco", nombre: "refresco grande", precio: 35 },
  { id: "nachos", nombre: "nachos con queso", precio: 55 },
  { id: "hotdog", nombre: "hot dog", precio: 45 },
  { id: "combo", nombre: "combo pareja", precio: 120 }
];
