import React from "react";
import Inicio from "./pages/Inicio";
import Ejercicio2 from "./pages/Ejercicio2";
import Ejercicio3 from "./pages/Ejercicio3";
import Ejercicio4 from "./pages/Ejercicio4";
import Ejercicio5 from "./pages/Ejercicio5";

// Páginas de Laboratorio
import Lab1 from "./pages/Lab1";
import Lab2 from "./pages/Lab2";
import Lab3 from "./pages/Lab3";
import Lab4 from "./pages/Lab4";
import Lab5 from "./pages/Lab5";
import Lab6 from "./pages/Lab6";

const routes = [
  { path: "/", element: <Inicio />, index: true },
  { path: "ejercicio2", element: <Ejercicio2 /> },
  { path: "ejercicio3", element: <Ejercicio3 /> },
  { path: "ejercicio4", element: <Ejercicio4 /> },
  { path: "ejercicio5", element: <Ejercicio5 /> },

  { path: "lab1", element: <Lab1 /> },
  { path: "lab2", element: <Lab2 /> },
  { path: "lab3", element: <Lab3 /> },
  { path: "lab4", element: <Lab4 /> },
  { path: "lab5", element: <Lab5 /> },
  { path: "lab6", element: <Lab6 /> },
];

export default routes;
