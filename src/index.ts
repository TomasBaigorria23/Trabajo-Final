// src/index.ts
const inquirer = require("inquirer");
import { TaskManager } from "./taskManager"; // Importación correcta de TaskManager
import chalk from "chalk";

const manager = new TaskManager();

async function crearTareaInteractiva() {
  const respuestas = await inquirer.prompt([
    {
      name: "title",
      message: "Título:",
      type: "input",
      validate: (v: string) => v.trim() !== "" || "El título no puede estar vacío"
    },
    {
      name: "description",
      message: "Descripción (opcional):",
      type: "input"
    },
    {
      name: "dueDate",
      message: "Fecha de vencimiento (YYYY-MM-DD) (enter = none):",
      type: "input",
      validate: (v: string) =>
        v.trim() === "" || /^\d{4}-\d{2}-\d{2}$/.test(v) || "Formato inválido (debe ser YYYY-MM-DD)"
    },
    {
      name: "difficulty",
      message: "Dificultad:",
      type: "list",
      choices: ["low", "medium", "high"],
      default: "medium"
    },
    {
      name: "priority",
      message: "Prioridad (1 a 5):",
      type: "number",
      default: 3,
      validate: (v: number) => (v >= 1 && v <= 5) || "Debe ser entre 1 y 5"
    }
  ]);

  const creada = manager.create({
    title: respuestas.title,
    description: respuestas.description,
    // Asegura que si está vacío, se pase null
    dueDate: respuestas.dueDate.trim() === "" ? null : respuestas.dueDate,
    difficulty: respuestas.difficulty,
    priority: respuestas.priority
  });

  console.log(chalk.green("\n✔ Tarea creada correctamente:\n"));
  console.log(creada);
}

async function listarTareas() {
  const tareas = manager.all();
  console.log(chalk.cyan("\n--- LISTA DE TAREAS ---\n"));
  
  if (tareas.length === 0) {
    console.log(chalk.yellow("No hay tareas activas."));
  } else {
    // Formatear la salida para que sea más legible en consola
    tareas.forEach(t => {
      const stateColor = t.state === 'done' ? chalk.green : chalk.yellow;
      const dueDateDisplay = t.dueDate ? ` (Vence: ${t.dueDate.toLocaleDateString()})` : '';
      console.log(
        `${chalk.bold(`[${t.id}] ${t.title}`)} ${stateColor(`(${t.state.toUpperCase()})`)}`
      );
      console.log(`  Descripción: ${t.description}`);
      console.log(`  Prioridad: ${t.priority} | Dificultad: ${t.difficulty}${dueDateDisplay}\n`);
    });
  }
}

async function eliminarTarea() {
  const tareas = manager.all();

  if (tareas.length === 0) {
    console.log(chalk.red("\nNo hay tareas para eliminar.\n"));
    return;
  }

  const { id } = await inquirer.prompt([
    {
      name: "id",
      message: "Elegí la tarea a eliminar:",
      type: "list",
      choices: tareas.map(t => ({ name: `${t.title} (${t.id})`, value: t.id }))
    }
  ]);

  manager.softDelete(id);

  console.log(chalk.yellow("\n✔ Tarea marcada como eliminada (soft delete)\n"));
}

async function marcarComoHecha() {
  const tareas = manager.all().filter(t => t.state !== "done");

  if (tareas.length === 0) {
    console.log(chalk.green("\nNo hay tareas pendientes.\n"));
    return;
  }

  const { id } = await inquirer.prompt([
    {
      name: "id",
      message: "Elegí la tarea a marcar como hecha:",
      type: "list",
      choices: tareas.map(t => ({ name: `${t.title} (${t.id})`, value: t.id }))
    }
  ]);

  manager.markDone(id);

  console.log(chalk.green("\n✔ Tarea marcada como completada\n"));
}

async function mostrarStats() {
  const stats = manager.stats();
  console.log(chalk.magenta("\n--- ESTADÍSTICAS ---\n"));
  
  console.log(`Tareas Totales: ${chalk.bold(stats.totalTasks)}`);
  console.log(`  ${chalk.yellow('Pendientes')}: ${stats.pending}`);
  console.log(`  ${chalk.green('Completadas')}: ${stats.completed}`);
  console.log(`  ${chalk.red('Eliminadas')}: ${stats.deleted}`);
  console.log('\nDistribución por Dificultad:');
  console.log(`  Low: ${stats.difficultyDistribution.low}`);
  console.log(`  Medium: ${stats.difficultyDistribution.medium}`);
  console.log(`  High: ${stats.difficultyDistribution.high}`);
}

async function menu() {
  console.log(chalk.blue("\n--- MENÚ PRINCIPAL ---\n"));

  const { opcion } = await inquirer.prompt([
    {
      name: "opcion",
      message: "Elegí una opción:",
      type: "list",
      choices: [
        { name: "Crear tarea", value: "crear" },
        { name: "Listar tareas activas", value: "listar" },
        { name: "Marcar como hecha", value: "done" },
        { name: "Eliminar tarea (soft delete)", value: "eliminar" },
        { name: "Ver estadísticas", value: "stats" },
        { name: "Salir", value: "salir" }
      ]
    }
  ]);

  switch (opcion) {
    case "crear":
      await crearTareaInteractiva();
      break;

    case "listar":
      await listarTareas();
      break;

    case "eliminar":
      await eliminarTarea();
      break;

    case "done":
      await marcarComoHecha();
      break;

    case "stats":
      await mostrarStats();
      break;

    case "salir":
      console.log(chalk.gray("\nSaliendo...\n"));
      process.exit(0);
  }

  await menu(); // vuelve al menú
}

console.log(chalk.bold("\n--- SISTEMA DE TAREAS (TP FINAL) ---\n"));
menu();