# ARCH·ATLAS — Інтерактивний довідник архітектурних матеріалів

Вебзастосунок-довідник для вивчення будівельних матеріалів за етапами будівництва (від земляних робіт до чистового оздоблення) з інтерактивним 3D-оглядом, хімічним і матеріальним складом, різновидами та прикладами архітектурних споруд.

## Стек та ключові технології
- **Ядро:** Vite, React 19, TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`)
- **Маршрутизація:** React Router (`/` · `/materials` · `/materials/:id` · `/companies` · `/info` · `/add` · `*`)
- **Серверний стан:** TanStack Query (`useQuery`, `useMutation`) + `AbortSignal` (скасування запитів у браузері)
- **Клієнтський стан:** `Context + useReducer` (3D-інспектор і сповіщення) та `Zustand` із `persist` у `localStorage` (порівняння матеріалів)
- **Форми та валідація:** керована форма пошуку/фільтрації + React Hook Form + Zod (`POST`-запит у REST API)
- **3D-візуалізація:** Three.js (`@react-three/fiber`, `@react-three/drei`)
- **Патерни та оптимізація:** Compound Components (`MaterialInspector`), `React.memo`, `useMemo`, `useCallback`
- **Тести та доступність:** Vitest, React Testing Library, `vitest-axe` / axe DevTools

---

## Дерево компонентів (Mermaid)

```mermaid
graph TD
  App["App (QueryClientProvider + InspectorProvider + BrowserRouter)"]
  App --> Layout["Layout (Header + Nav + Toast)"]

  Layout --> HomePage["HomePage (/)"]
  Layout --> MaterialsPage["MaterialsPage (/materials)"]
  Layout --> DetailPage["MaterialDetailPage (/materials/:id)"]
  Layout --> ComparePage["ComparePage (/companies)"]
  Layout --> InfoPage["InfoPage (/info)"]
  Layout --> AddPage["AddMaterialPage (/add)"]
  Layout --> NotFound["NotFoundPage (*)"]

  HomePage --> ImgHome["BuildingImage"]

  MaterialsPage --> SearchBar["MaterialsSearchBar (memo)"]
  MaterialsPage --> StagesGrid["StagesGrid (memo)"]
  MaterialsPage --> Catalog["MaterialsCatalog"]
  MaterialsPage --> Modal["StageExplorerModal"]

  StagesGrid --> StageIcon["StageIcon"]
  Catalog --> Card["MaterialCard (memo)"]
  Card --> ImgCard["BuildingImage"]

  Modal --> ViewerModal["Material3DViewer (memo)"]
  Modal --> ImgModal["BuildingImage"]
  Modal --> InspectorModal["MaterialInspector (Compound Components)"]

  DetailPage --> ViewerDetail["Material3DViewer (memo)"]
  DetailPage --> InspectorDetail["MaterialInspector (Compound Components)"]
  DetailPage --> ImgDetail["BuildingImage"]
```

---

## Діаграма потоку даних (Mermaid)

```mermaid
flowchart LR
  User((Користувач)) -->|Пошук / фільтр| SearchBar["MaterialsSearchBar"]
  SearchBar -->|useDebounce| TQ["TanStack Query (useQuery + AbortSignal)"]
  TQ -->|GET /materials| API[("MockAPI REST API")]
  API -->|JSON| TQ
  TQ -->|Дані / Loading / Error| UI["MaterialsCatalog + MaterialDetailPage"]

  User -->|Клік етапу або 3D| Ctx["InspectorContext (useReducer)"]
  Ctx --> Viewer["Material3DViewer (3D + розбір складу)"]

  User -->|Додати до порівняння| Zustand[("Zustand + localStorage")]
  Zustand --> ComparePage["ComparePage"]

  User -->|Форма RHF + Zod| Mut["useMutation (POST /materials)"]
  Mut --> API
  Mut -->|invalidateQueries| TQ
```

---

## Локальний запуск та перевірка
```bash
npm install
# Додайте VITE_API_URL у файл .env
npm run dev
npm test
npm run build
```