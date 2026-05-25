# Sistema de Gestión de Biblioteca

TypeScript · Express · UI web · Jest (TDD) · Selenium WebdriverIO (POM).

**Repositorio:** [github.com/Macodev1100/t2mio-cps](https://github.com/Macodev1100/t2mio-cps)

## Documentación

| Documento | Contenido |
|-----------|-----------|
| [docs/DOCUMENTACION-COMPLETA.md](docs/DOCUMENTACION-COMPLETA.md) | **Documentación detallada** (HU, CP, API, arquitectura, instalación Windows, pruebas) |
| [docs/CASO-EVALUACION.md](docs/CASO-EVALUACION.md) | Resumen del caso de evaluación |

## Inicio rápido (Windows)

```powershell
git clone https://github.com/Macodev1100/t2mio-cps.git
cd t2mio-cps
npm.cmd install
npm.cmd run dev
```

Abrir **http://localhost:3000**

> Si PowerShell bloquea `npm`, usa `npm.cmd` o ejecuta `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`. Ver [docs/DOCUMENTACION-COMPLETA.md §8](docs/DOCUMENTACION-COMPLETA.md#8-instalación-en-máquina-nueva-windows).

## Comandos

```powershell
npm.cmd run dev              # servidor desarrollo
npm.cmd test                 # 43 pruebas unitarias + JUnit
npm.cmd run test:coverage    # cobertura HTML
npm.cmd run test:e2e:headless   # 8 pruebas Selenium (servidor activo)
```

## Informes de prueba

| Comando | Archivo |
|---------|---------|
| `npm test` | `test-results/jest/junit.xml` |
| `npm run test:coverage` | `coverage/lcov-report/index.html` |
| `npm run test:e2e` | `test-results/e2e/junit/` |

## Alcance

- **Libros:** CRUD + búsqueda
- **Miembros:** CRUD
- **Préstamos:** registro con stock y límites
- **Devoluciones:** mora por retraso

## Estructura

```
src/           API REST (capas)
frontend/      Interfaz web
e2e/           Selenium + Page Objects
docs/          Documentación del caso
```
