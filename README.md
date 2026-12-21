# ARCH·ATLAS — Інтерактивний довідник архітектурних матеріалів

- **Заявлений рівень:** **A (91-100 балів)**
- **Опубліковано на Vercel:** https://arch-atlas-tau.vercel.app

---

## Короткий підсумок: що зроблено
Створено інтерактивний вебзастосунок-довідник будівельних та архітектурних матеріалів на **Vite + React 19 + строгий TypeScript**:

- **Рівень E:** компонентна архітектура з типізованими пропсами, `useState` / `useEffect`, списки з `key`, керована форма пошуку та фільтрації (`src/components/materials/MaterialsSearchBar.tsx`), публікація на Vercel, дерево компонентів у Mermaid.
- **Рівень D:** маршрутизація на `React Router` (`/`, `/materials`, `/materials/:id` з параметром, `/companies`, `/info`, `/add`, `*`), публічний REST API на `MockAPI.io` (`src/api/materialsApi.ts`), стани завантаження, помилки й порожнього результату (`MaterialsCatalog.tsx`), скасування запитів з браузера через `AbortSignal`.
- **Рівень C:** спільний стан через `Context + useReducer` (`src/context/InspectorContext.tsx`), власний хук `useDebounce` (`src/hooks/useDebounce.ts`), форма додавання на **React Hook Form + Zod**, що надсилає `POST`-запит (`src/pages/AddMaterialPage.tsx`) з прив’язкою помилок до полів через `aria-invalid` та `aria-describedby`, перевірка доступності `axe` без порушень, діаграма потоку даних у Mermaid.
- **Рівень B:** глобальний клієнтський стан порівняння матеріалів на **Zustand** зі збереженням у `localStorage` (`src/store/useCompareStore.ts`), обґрунтований патерн проєктування **Compound Components** (`src/components/MaterialInspector.tsx`).
- **Рівень A:** **TanStack Query** (`useQuery`, `useMutation` у `src/hooks/useMaterials.ts`) замість власного коду запитів, мемоізація (`React.memo`, `useMemo`, `useCallback`), автотести на **Vitest + React Testing Library + `vitest-axe`** (`src/test/materials.test.tsx`), строгий TypeScript (`"strict": true`, `"noUncheckedIndexedAccess": true`).
- **Додатково реалізовано:** каталог із 9 етапів будівництва (категорії → підкатегорії/матеріали → пошук у розділі) та інтерактивний **3D-огляд матеріалів на Three.js** (`@react-three/fiber`, `@react-three/drei`) з можливістю обертання на 360° та пошарового розбору хімічного складу.

---

## Перевірка доступності (`axe` та Lighthouse)
- **Автотест `vitest-axe` (`npm test`):** **0 порушень (0 violations)** на сторінці каталогу матеріалів та на сторінці форми додавання.
- **Google Lighthouse (Vercel Production, `/materials`):** **Accessibility — 100 / 100**, **CLS — 0**, **Performance — 89**.
  - Усі поля форми зв’язані з `<label>`, а повідомлення про помилки прив’язані через `aria-invalid` та `aria-describedby`.
  - 3D-сцена має `role="img"`, описовий `aria-label` та доступні кнопки керування з клавіатури.
  
<img width="1355" height="737" alt="image (6)" src="https://github.com/user-attachments/assets/103cc3f0-afff-4669-a88a-53d4ede5204e" />
---
<img width="1263" height="691" alt="image" src="https://github.com/user-attachments/assets/e33b5db2-44b4-4439-bd5c-f63c1f217d6d" />

## Вимірювання мемоізації в React Profiler (Рівень A)
Сценарій тестування: зміна стану на сторінці `/materials` (введення пошукового запиту / взаємодія, коли незмінні дочірні компоненти `StagesGrid`, `MaterialsSearchBar`, `MaterialCard`, `Material3DViewer`, `CompositionList` не повинні перерендерюватися).

- **До мемоізації (без `React.memo`):** перерендерювалися всі дочірні компоненти та картки (`ВКАЖИ_ЧАС_ДО мс`).
- **Після мемоізації (`React.memo` + `useMemo` + `useCallback`):** для незмінених дочірніх компонентів Profiler фіксує **`Did not render (Memo)`**, час коміту зменшився до **`ВКАЖИ_ЧАС_ПІСЛЯ мс`**.

**Скріншот Profiler «До»:**
<img width="1919" height="921" alt="image" src="https://github.com/user-attachments/assets/cd722297-c74d-4756-b577-b0a3c7d70d80" />


**Скріншот Profiler «Після»:**
<img width="1919" height="915" alt="image" src="https://github.com/user-attachments/assets/61ce7dc3-9cea-4831-99e7-6e6ca65cae05" />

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

## Використання AI
- **Інструмент:** Google Gemini.
- **Для чого використовувався:**
  - допоміг правильно спроєктувати структури проєкту та строгої типізації TypeScript;
  - розбір помилок та причин винекнення.
- **Самостійна робота:** вибір та опрацювання предметної області (9 етапів будівництва й матеріали), підбір і завантаження зображень, налаштування `MockAPI.io` та хостингу `Vercel`, перевірка в браузері (Lighthouse, React Profiler), запуск тестів і фінальне доопрацювання, написання коду.

---

## Локальний запуск і перевірка
```bash
npm install
npm run dev
npm test
npm run build
```
