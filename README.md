# Trackly

Aplicación web de finanzas personales para registrar ingresos y gastos, definir presupuestos mensuales y seguir compras en cuotas según el cierre de cada tarjeta. [Abrir la demo](https://trackly-zeta-woad.vercel.app/?demo=1)

## Ejecutar en local

Usá Node.js 24 y pnpm para el entorno local.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Para recorrer la app con datos de ejemplo, elegí **Probar demo** o agregá `?demo=1` a la URL del servidor de desarrollo. La demo carga movimientos, presupuestos y tarjetas para el mes actual y el anterior. Podés editar los ejemplos y recuperarlos con **Restablecer demo**. [Abrir la demo local](http://localhost:5173/?demo=1)

## Funcionalidades

- **Movimientos.** Registro de ingresos y gastos, listado por día, saldo mensual, filtros por categoría y medio de pago y calculadora integrada para ingresar importes.
- **Presupuestos.** Límite general y límites por categoría, con consumo mensual, saldo disponible y acceso a los movimientos de cada presupuesto personalizado.
- **Tarjetas.** Día de cierre configurable, compras en cuotas y resumen por tarjeta para el período elegido.
- **Navegación.** El selector de mes se comparte entre las tres vistas. La interfaz usa una barra inferior con etiquetas y adapta la grilla de presupuestos al ancho disponible.

## Arquitectura

La aplicación usa React 19, TypeScript y Vite. Tailwind CSS define los estilos y Radix UI aporta las primitivas de diálogo. Las versiones resueltas están en el [lockfile de pnpm](pnpm-lock.yaml).

```text
src/
├── App.tsx         # Composición de las tres vistas y navegación local
├── features/       # Movimientos, presupuestos, tarjetas y formularios
└── shared/
    ├── components/ # Diálogos, selector de mes y navegación
    ├── context/    # Mes seleccionado
    ├── data/       # Adaptador de persistencia y datos de demo
    └── utils/      # Reglas compartidas de cálculo, fechas y filtros
```

Cada dominio organiza su UI, sus hooks y su repositorio. Los hooks coordinan el estado de la vista y las operaciones del repositorio. El contexto global contiene el mes seleccionado. Los cálculos de saldo, el progreso de presupuestos y los filtros se implementan como funciones puras que pueden probarse por separado. [Composición de la app](src/App.tsx) · [Hook de movimientos](src/features/movements/hooks/useMovements.ts)

### Persistencia y aislamiento de la demo

Los repositorios comparten un adaptador que elige el almacenamiento según la URL. El modo personal usa `localStorage` y conserva las claves existentes de movimientos, tarjetas y presupuestos. La demo usa una sola copia en `sessionStorage`, asociada a la pestaña y disponible al recargar. Restablecer la demo reemplaza esa copia por los datos de ejemplo. Ambos modos ejercitan las mismas reglas de negocio. Los datos personales quedan asociados al navegador y al origen de la aplicación. [Adaptador de persistencia](src/shared/data/financeStorage.ts) · [Datos de demo](src/shared/data/demoData.ts)

### Reglas de negocio

- **Cuotas y cierres.** Cada cuota conserva la fecha real de compra y tiene un período de resumen (`statementPeriod`). Una compra posterior al día de cierre entra en el siguiente resumen. Los presupuestos personalizados imputan el crédito por período de resumen. El presupuesto general y el saldo de Movimientos excluyen compras en crédito. [Cálculo del período](src/shared/utils/statementPeriod.ts) · [Generación de cuotas](src/shared/utils/generateInstallments.ts) · [Reglas de presupuestos](src/shared/utils/getBudgetMovements.ts)
- **Presupuestos por mes.** Al abrir un mes por primera vez, el repositorio copia los límites del mes anterior disponible más cercano. También admite registros del formato histórico como punto de partida. Cada mes conserva su propia configuración. [Repositorio de presupuestos](src/features/budgets/data/budgetsRepository.ts)
- **Cálculo de importes.** La calculadora usa un parser de operaciones aritméticas con precedencia para multiplicación y división. Los filtros de movimientos combinan categorías y medios de pago por intersección. [Parser](src/features/movement-form/utils/evaluateExpression.ts) · [Composición de filtros](src/shared/utils/applyMovementFilters.ts)

## Pruebas y verificación

Vitest y React Testing Library cubren reglas de cálculo y fechas, persistencia, aislamiento del modo demo y comportamiento de componentes. Los archivos de prueba están junto al código que ejercitan. [Prueba de aislamiento](src/shared/data/financeStorage.test.ts) · [Pruebas de cuotas](src/shared/utils/generateInstallments.test.ts)

```sh
pnpm test run  # Ejecuta la suite una vez
pnpm test      # Ejecuta Vitest en modo watch
pnpm lint      # Revisa el código con ESLint
pnpm build     # Verifica TypeScript y genera el build de producción
pnpm preview   # Sirve el build de producción en local
```
