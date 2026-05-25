# Documentación completa — Sistema de Gestión de Biblioteca

**Repositorio:** [https://github.com/Macodev1100/t2mio-cps](https://github.com/Macodev1100/t2mio-cps)  
**Versión del proyecto:** 1.0.0  
**Stack:** TypeScript, Node.js, Express, HTML/CSS/JS, Jest, WebdriverIO (Selenium), ChromeDriver.

---

## Tabla de contenidos

1. [Descripción del caso](#1-descripción-del-caso)
2. [Historias de usuario y criterios BDD](#2-historias-de-usuario-y-criterios-bdd)
3. [Casos de prueba funcionales (CP01–CP04)](#3-casos-de-prueba-funcionales-cp01cp04)
4. [Arquitectura del software](#4-arquitectura-del-software)
5. [Reglas de negocio](#5-reglas-de-negocio)
6. [API REST (referencia detallada)](#6-api-rest-referencia-detallada)
7. [Interfaz web (frontend)](#7-interfaz-web-frontend)
8. [Instalación en máquina nueva (Windows)](#8-instalación-en-máquina-nueva-windows)
9. [Ejecución del proyecto](#9-ejecución-del-proyecto)
10. [Pruebas unitarias (Jest / TDD)](#10-pruebas-unitarias-jest--tdd)
11. [Pruebas E2E (Selenium / WebdriverIO)](#11-pruebas-e2e-selenium--webdriverio)
12. [Informes y evidencias de prueba](#12-informes-y-evidencias-de-prueba)
13. [Estructura de carpetas](#13-estructura-de-carpetas)
14. [Variables de entorno y scripts npm](#14-variables-de-entorno-y-scripts-npm)
15. [Solución de problemas](#15-solución-de-problemas)

---

## 1. Descripción del caso

Sistema para que un **bibliotecario** gestione el ciclo de vida de una biblioteca pequeña:

| Módulo | Operaciones |
|--------|-------------|
| **Libros** | Alta, consulta, búsqueda, actualización, baja |
| **Miembros** | Registro, consulta, actualización, baja |
| **Préstamos** | Registro con control de inventario y límites |
| **Devoluciones** | Cierre de préstamo y cálculo de mora por retraso |

**Persistencia:** en memoria (reiniciar el servidor borra los datos).  
**Acceso:** API REST en `/api` e interfaz web en la raíz `/`.

---

## 2. Historias de usuario y criterios BDD

### HU01 — Gestión de libros

**Como** bibliotecario, **quiero** registrar y administrar libros **para** mantener el catálogo actualizado.

| Criterio | Comportamiento esperado |
|----------|-------------------------|
| Alta con ISBN único | Se crea el libro con ejemplares disponibles = total |
| ISBN duplicado | Error; no se crea segundo registro |
| Búsqueda | Filtra por título, autor, ISBN o categoría (parcial, sin distinguir mayúsculas) |
| Edición | Actualiza metadatos; no permite bajar ejemplares totales por debajo de los prestados |
| Baja | Solo si no hay préstamos activos sobre ese ISBN y no hay ejemplares prestados |

### HU02 — Gestión de miembros

**Como** bibliotecario, **quiero** registrar miembros **para** autorizar préstamos.

| Criterio | Comportamiento esperado |
|----------|-------------------------|
| Alta válida | Miembro en estado `activo` por defecto |
| Documento duplicado | Error |
| Correo inválido | Error |
| Campos obligatorios vacíos | Error (API y validación en UI) |
| Baja | Solo si no tiene préstamos `en_curso` |

### HU03 — Préstamos

**Como** bibliotecario, **quiero** registrar préstamos **para** controlar salida de ejemplares.

| Criterio | Comportamiento esperado |
|----------|-------------------------|
| Préstamo válido | Estado `en_curso`, vencimiento a 14 días, `availableCopies` disminuye |
| Sin stock | Error `NO_COPIES_AVAILABLE` |
| Miembro inactivo | Error |
| Más de 5 préstamos activos | Error `MAX_LOANS_EXCEEDED` |

### HU04 — Devoluciones

**Como** bibliotecario, **quiero** registrar devoluciones **para** cerrar préstamos y aplicar mora.

| Criterio | Comportamiento esperado |
|----------|-------------------------|
| Devolución a tiempo | `lateDays = 0`, `fineAmount = 0`, ejemplar liberado |
| Devolución tardía | `lateDays` = días calendario después del vencimiento; multa = días × 0,50 |
| Préstamo ya devuelto | Error `LOAN_NOT_ACTIVE` |

---

## 3. Casos de prueba funcionales (CP01–CP04)

Dos casos por historia de usuario (flujo feliz + flujo de error).

| ID | HU | Tipo | Descripción | Spec E2E | Tests Jest relacionados |
|----|-----|------|-------------|----------|-------------------------|
| **CP01-01** | HU01 | Feliz | Registrar libro con ISBN único | `cp01-books.functional.spec.js` | `BookService` register |
| **CP01-02** | HU01 | Error | Rechazar ISBN duplicado | `cp01-books.functional.spec.js` | `BookService` duplicate ISBN |
| **CP02-01** | HU02 | Feliz | Registrar miembro válido | `cp02-members.functional.spec.js` | `MemberService` register |
| **CP02-02** | HU02 | Error | Rechazar datos incompletos | `cp02-members.functional.spec.js` | validaciones vacías |
| **CP03-01** | HU03 | Feliz | Préstamo y reducción de disponibles | `cp03-loans.functional.spec.js` | `LoanService` registerLoan |
| **CP03-02** | HU03 | Error | Sin ejemplares disponibles | `cp03-loans.functional.spec.js` | `NO_COPIES_AVAILABLE` |
| **CP04-01** | HU04 | Feliz | Devolución sin mora | `cp04-returns.functional.spec.js` | `registerReturn` on time |
| **CP04-02** | HU04 | Alterno | Devolución tardía con mora | `cp04-returns.functional.spec.js` | late days + fine |

---

## 4. Arquitectura del software

Diseño por **capas** (estilo hexagonal simplificado), principios **SOLID** (servicios con una responsabilidad, dependencia de interfaces `I*Repository`, inyección en `container.ts`).

```
┌─────────────────────────────────────────────────────────┐
│  frontend/public  (HTML + app.js + api.js)              │
└──────────────────────────┬──────────────────────────────┘
                           │ HTTP
┌──────────────────────────▼──────────────────────────────┐
│  presentation/  routes, controllers, errorHandler         │
└──────────────────────────┬──────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────┐
│  application/   BookService, MemberService, LoanService │
│                 ports: IBookRepository, etc.            │
└──────────────────────────┬──────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────┐
│  domain/        entities, validators, dateUtils, errors  │
└──────────────────────────┬──────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────┐
│  infrastructure/  InMemoryBook/Member/LoanRepository      │
└─────────────────────────────────────────────────────────┘
```

| Archivo clave | Rol |
|---------------|-----|
| `src/index.ts` | Arranque del servidor |
| `src/app.ts` | Express: `/api`, estáticos, `/health` |
| `src/composition/container.ts` | Singleton: cablea repos → servicios → controladores |
| `src/application/services/*.ts` | Casos de uso |
| `src/presentation/routes/index.ts` | Mapa de rutas |
| `src/config/constants.ts` | Política de biblioteca |

---

## 5. Reglas de negocio

Definidas en `src/config/constants.ts`:

```typescript
LIBRARY_POLICY = {
  LOAN_DURATION_DAYS: 14,           // días hasta vencimiento
  MAX_ACTIVE_LOANS_PER_MEMBER: 5,   // préstamos simultáneos
  LATE_FINE_PER_DAY: 0.5,           // multa por día de retraso
}
```

**Préstamo:** `dueDate = startDate + 14 días`. ID préstamo: `P-` + fragmento UUID.  
**Devolución:** `lateDays = max(0, días entre dueDate y returnDate)`; `fineAmount = lateDays × 0.5` (redondeo 2 decimales).  
**Libro:** ISBN único (normalizado sin espacios). No eliminar si hay préstamos activos o copias prestadas.  
**Miembro:** documento único en mayúsculas; estados `activo` | `inactivo`.

---

## 6. API REST (referencia detallada)

**Base URL:** `http://localhost:3000/api`  
**Formato:** JSON. Errores: `{ "error": { "message": "...", "code": "..." } }`.

### Salud

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/health` | `{ "status": "ok" }` (fuera de `/api`) |

### Libros (HU01)

| Método | Ruta | Body / query | Respuesta |
|--------|------|--------------|-----------|
| GET | `/books` | — | Lista de libros |
| GET | `/books/search?q=texto` | `q` obligatorio | Libros que coinciden |
| GET | `/books/:id` | — | Detalle |
| POST | `/books` | `{ title, author, isbn, category, totalCopies?, createdBy? }` | 201 + libro |
| PUT | `/books/:id` | Campos a actualizar | Libro actualizado |
| DELETE | `/books/:id` | — | Mensaje de baja |

### Miembros (HU02)

| Método | Ruta | Body | Notas |
|--------|------|------|-------|
| GET | `/members` | — | Lista |
| GET | `/members/:id` | — | Detalle |
| POST | `/members` | `{ fullName, document, email, phone, status? }` | `status` default `activo` |
| PUT | `/members/:id` | Campos parciales | |
| DELETE | `/members/:id` | — | Falla si hay préstamos activos |

### Préstamos y devoluciones (HU03 / HU04)

| Método | Ruta | Body | Notas |
|--------|------|------|-------|
| GET | `/loans` | — | Todos los préstamos |
| GET | `/loans/:id` | — | Detalle |
| GET | `/members/:memberId/loans/active` | — | Solo `en_curso` |
| POST | `/loans` | `{ memberId, bookIsbn, registeredBy? }` | 201 |
| POST | `/loans/:id/return` | `{ returnDate? }` ISO opcional | Calcula mora |

**Ejemplo devolución tardía:**

```http
POST /api/loans/P-XXXXXXXX/return
Content-Type: application/json

{ "returnDate": "2099-06-15T12:00:00.000Z" }
```

---

## 7. Interfaz web (frontend)

Ruta: `frontend/public/`

| Sección | IDs principales | Acciones |
|---------|-----------------|----------|
| Libros | `#form-book`, `#table-books-body` | CRUD, búsqueda `#input-book-search` |
| Miembros | `#form-member`, `#table-members-body` | CRUD |
| Préstamos | `#form-loan`, `#table-loans-body` | Crear préstamo |
| Devoluciones | `#form-return`, `#return-summary` | Devolver + resumen mora |

Alertas globales: `#system-alert` con `data-alert-type` (`success` | `error` | `warning`).  
Cliente API: `frontend/public/js/api.js` → prefijo `/api`.

---

## 8. Instalación en máquina nueva (Windows)

### Requisitos

- **Node.js 18+** (incluye npm)
- **Google Chrome** (solo para E2E)
- **Git** (para clonar)

### 1) Instalar Node

```powershell
winget install OpenJS.NodeJS.LTS
```

Cerrar y reabrir la terminal. Verificar:

```powershell
node -v
npm.cmd -v
```

### 2) Error PowerShell: scripts deshabilitados

Si aparece *«running scripts is disabled»* al usar `npm`:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

O usar siempre:

```powershell
npm.cmd install
npm.cmd run dev
```

O ejecutar comandos en **Símbolo del sistema (CMD)** en lugar de PowerShell.

### 3) Clonar el repositorio

```powershell
git clone https://github.com/Macodev1100/t2mio-cps.git
cd t2mio-cps
npm.cmd install
```

---

## 9. Ejecución del proyecto

### Modo desarrollo (recomendado)

```powershell
npm.cmd run dev
```

- UI: http://localhost:3000  
- API: http://localhost:3000/api  

### Modo producción local

```powershell
npm.cmd run build
npm.cmd start
```

### Puerto distinto

```powershell
$env:PORT=3001
npm.cmd run dev
```

---

## 10. Pruebas unitarias (Jest / TDD)

```powershell
npm.cmd test
npm.cmd run test:coverage
```

| Archivo | Enfoque |
|---------|---------|
| `src/domain/utils/__tests__/dateUtils.test.ts` | Cálculo de días de retraso |
| `src/application/services/__tests__/BookService.test.ts` | HU01 |
| `src/application/services/__tests__/MemberService.test.ts` | HU02 |
| `src/application/services/__tests__/LoanService.test.ts` | HU03, HU04 |

**Total: 43 pruebas** con repositorios mock en `src/test/helpers/`.

---

## 11. Pruebas E2E (Selenium / WebdriverIO)

**Requisito:** servidor corriendo (`npm run dev`).

**Terminal 1:**

```powershell
npm.cmd run dev
```

**Terminal 2:**

```powershell
npm.cmd run test:e2e
# o sin ventana:
npm.cmd run test:e2e:headless
```

| Carpeta | Contenido |
|---------|-----------|
| `e2e/pageobjects/` | Page Object Model |
| `e2e/specs/` | 4 archivos, 8 escenarios |
| `e2e/helpers/testData.js` | Datos y `uniqueSuffix()` |
| `e2e/wdio.conf.js` | Chrome + JUnit + capturas en fallo |
| `scripts/install-chromedriver.js` | Descarga ChromeDriver (v148) |

Si falla el driver:

```powershell
node scripts/install-chromedriver.js --force
```

**Nota:** los datos en memoria se acumulan entre ejecuciones; si hay fallos extraños, reinicia `npm run dev`.

---

## 12. Informes y evidencias de prueba

Generados localmente (en `.gitignore`):

| Comando | Salida |
|---------|--------|
| `npm test` | `test-results/jest/junit.xml` |
| `npm run test:coverage` | `coverage/lcov-report/index.html` |
| `npm run test:e2e` | `test-results/e2e/junit/wdio-*.xml` |
| E2E fallido | `test-results/e2e/screenshots/*.png` |

---

## 13. Estructura de carpetas

```
t2mio-cps/
├── docs/
│   ├── CASO-EVALUACION.md          # Resumen evaluación
│   └── DOCUMENTACION-COMPLETA.md   # Este documento
├── e2e/                            # Selenium WebdriverIO
├── frontend/public/                # UI estática
├── scripts/install-chromedriver.js
├── src/
│   ├── application/                # Servicios y puertos
│   ├── composition/                # DI container
│   ├── config/                     # LIBRARY_POLICY
│   ├── domain/                     # Entidades y utilidades
│   ├── infrastructure/             # Repos en memoria
│   └── presentation/               # HTTP
├── jest.config.js
├── package.json
└── README.md
```

---

## 14. Variables de entorno y scripts npm

| Variable | Uso | Default |
|----------|-----|---------|
| `PORT` | Puerto HTTP | `3000` |
| `BASE_URL` | URL para E2E | `http://localhost:3000` |
| `HEADLESS` | Chrome sin UI en E2E | — |
| `CHROMEDRIVER_VERSION` | Versión del driver | `148.0.7778.179` |

| Script | Acción |
|--------|--------|
| `npm run dev` | Servidor con recarga (ts-node-dev) |
| `npm run build` | Compila a `dist/` |
| `npm start` | Ejecuta `dist/index.js` |
| `npm test` | Jest + JUnit |
| `npm run test:coverage` | Cobertura HTML |
| `npm run test:e2e` | 8 casos Selenium |
| `npm run test:e2e:headless` | E2E sin ventana |

---

## 15. Solución de problemas

| Problema | Solución |
|----------|----------|
| `npm` bloqueado en PowerShell | `Set-ExecutionPolicy` o `npm.cmd` o CMD |
| `npm` no reconocido | Reinstalar Node y reiniciar terminal |
| Puerto 3000 en uso | `netstat -ano \| findstr :3000` y cerrar proceso o cambiar `PORT` |
| E2E no conecta | Verificar `npm run dev` activo |
| ChromeDriver incompatible | `node scripts/install-chromedriver.js --force` |
| Datos “sucios” en pruebas | Reiniciar servidor (memoria volátil) |

---

## Autor y entrega

Proyecto de evaluación **T2 CPS / MIO** — Sistema de Gestión de Biblioteca.  
Código fuente y documentación en: **https://github.com/Macodev1100/t2mio-cps**
