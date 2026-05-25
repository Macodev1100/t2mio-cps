import { createApp } from "./app";

const PORT = process.env.PORT ?? 3000;

const app = createApp();

app.listen(PORT, () => {
  console.log(`Sistema de Gestión de Biblioteca escuchando en http://localhost:${PORT}`);
  console.log(`API base: http://localhost:${PORT}/api`);
});
