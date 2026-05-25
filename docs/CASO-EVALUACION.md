# Sistema de Gestión de Biblioteca — Caso de evaluación

> Documentación ampliada: [DOCUMENTACION-COMPLETA.md](./DOCUMENTACION-COMPLETA.md) · Repositorio: [t2mio-cps](https://github.com/Macodev1100/t2mio-cps)

## Funcionalidades implementadas

| Módulo | Operaciones |
|--------|-------------|
| **Libros** | Crear, consultar, buscar, actualizar, eliminar |
| **Miembros** | Registrar, consultar, actualizar, eliminar |
| **Préstamos** | Registrar, consultar |
| **Devoluciones** | Registrar (con mora) |

API: `http://localhost:3000/api` · UI: `http://localhost:3000`

### Endpoints principales

| Método | Ruta | Acción |
|--------|------|--------|
| GET | `/books` | Listar |
| GET | `/books/search?q=` | Buscar |
| GET | `/books/:id` | Detalle |
| POST | `/books` | Crear |
| PUT | `/books/:id` | Actualizar |
| DELETE | `/books/:id` | Eliminar |
| GET/POST/PUT/DELETE | `/members` | CRUD miembros |
| POST | `/loans` | Crear préstamo |
| POST | `/loans/:id/return` | Devolución |

---

## Historias de usuario (resumen)

- **HU01 Libros:** CRUD + búsqueda por título, autor, ISBN, categoría.
- **HU02 Miembros:** CRUD con validación de documento único.
- **HU03 Préstamos:** Registro con control de stock y límites.
- **HU04 Devoluciones:** Cierre de préstamo y cálculo de mora.

## Pruebas

- **Unitarias:** `npm test` (Jest, servicios con mocks).
- **Cobertura unitaria:** `npm run test:coverage` → informe HTML en `coverage/lcov-report/index.html`.
- **Funcionales (Selenium):** ver sección siguiente.

### Informes persistentes

Tras cada ejecución se generan archivos locales (carpetas en `.gitignore`):

| Tipo | Comando | Archivos |
|------|---------|----------|
| Unitarias JUnit | `npm test` | `test-results/jest/junit.xml` |
| Cobertura | `npm run test:coverage` | `coverage/` (abrir `coverage/lcov-report/index.html`) |
| E2E JUnit | `npm run test:e2e` | `test-results/e2e/junit/wdio-*.xml` |
| E2E capturas | solo si un caso falla | `test-results/e2e/screenshots/*.png` |

---

## Cómo ejecutar Selenium (WebdriverIO)

**Requisitos:** Node.js 18+, Google Chrome instalado.

**Terminal 1** — levantar la aplicación:

```bash
cd "g:\General File Folder\Project Folder\t2cps"
npm install
npm run dev
```

**Terminal 2** — ejecutar los 8 casos (CP01-01 … CP04-02):

```bash
cd "g:\General File Folder\Project Folder\t2cps"
npm run test:e2e
```

Sin abrir ventana del navegador (headless):

```bash
npm run test:e2e:headless
```

| Carpeta | Contenido |
|---------|-----------|
| `e2e/pageobjects/` | Page Object Model (selectores y acciones) |
| `e2e/specs/` | 8 escenarios funcionales |

Si falla ChromeDriver: `node scripts/install-chromedriver.js --force`
