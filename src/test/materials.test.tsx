import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';
import { materialsApi } from '../api/materialsApi';
import { InspectorProvider } from '../context/InspectorContext';
import { useDebounce } from '../hooks/useDebounce';
import { AddMaterialPage, createMaterialSchema } from '../pages/AddMaterialPage';
import { HomePage } from '../pages/HomePage';
import type { Material } from '../types/material';

vi.mock('@react-three/fiber', () => ({
  Canvas: () => <div data-testid="three-canvas-mock" />,
  useFrame: vi.fn(),
}));

vi.mock('@react-three/drei', () => ({
  OrbitControls: () => null,
}));

vi.mock('../api/materialsApi', () => ({
  materialsApi: {
    getAll: vi.fn(),
    getById: vi.fn(),
    create: vi.fn(),
  },
}));

const mockedApi = vi.mocked(materialsApi);

const mockBrick: Material = {
  id: '1',
  name: 'Цегла',
  category: 'masonry',
  shortDescription: 'Штучний кам’яний матеріал із обпаленої глини для стін і фасадів.',
  applications: ['Тримальні стіни', 'Фасади'],
  density: '1800 кг/м³',
  colorHex: '#b34b34',
  shape: 'brick',
  composition: [
    {
      component: 'Глина',
      formula: 'Al₂O₃·2SiO₂·2H₂O',
      percentage: 70,
      role: 'Пластичність та спікання',
      color: '#a64b35',
    },
    {
      component: 'Кварцовий пісок',
      formula: 'SiO₂',
      percentage: 30,
      role: 'Зменшення усадки',
      color: '#d4a373',
    },
  ],
  subtypes: [
    {
      id: 'clinker',
      name: 'Клінкерна цегла',
      usage: 'Фасади та бруківка',
      strength: 'M400',
      frostResistance: 'F200',
      thermalConductivity: '0.70 Вт/(м·К)',
      colorHex: '#6e2c22',
      roughness: 0.55,
    },
  ],
  buildingExamples: [
    {
      id: 'lutsk',
      title: 'Замок Любарта',
      location: 'Луцьк, Україна',
      year: 'XIV ст.',
      subtypeUsed: 'Повнотіла керамічна цегла',
      imageUrl: 'https://example.com/lutsk.jpg',
      fact: 'В’їзна вежа стоїть майже 700 років.',
    },
  ],
};

function renderWithProviders(ui: ReactNode) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <InspectorProvider>
        <MemoryRouter>
          <main>{ui}</main>
        </MemoryRouter>
      </InspectorProvider>
    </QueryClientProvider>,
  );
}

describe('Arch Atlas — тести рівня A', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('валідує дані через Zod-схему createMaterialSchema', () => {
    const invalid = createMaterialSchema.safeParse({
      name: 'А',
      category: 'masonry',
      shape: 'brick',
      density: '',
      colorHex: '#b34b34',
      shortDescription: 'Коротко',
      applicationsText: '',
      componentName: '',
      componentFormula: '',
      componentPercent: 150,
      componentRole: '',
      subtypeName: '',
      subtypeUsage: '',
      strength: '',
      frostResistance: '',
      buildingTitle: '',
      buildingLocation: '',
      buildingYear: '',
      buildingImageUrl: 'not-a-url',
      buildingFact: '',
    });

    expect(invalid.success).toBe(false);

    const valid = createMaterialSchema.safeParse({
      name: 'Травертин',
      category: 'stone',
      shape: 'slab',
      density: '2400 кг/м³',
      colorHex: '#d4c8aa',
      shortDescription: 'Натуральний пористий вапняк для теплих фасадів і колонад.',
      applicationsText: 'Фасади, колонади',
      componentName: 'Кальцит',
      componentFormula: 'CaCO₃',
      componentPercent: 95,
      componentRole: 'Основна кристалічна матриця каменю',
      subtypeName: 'Римський травертин',
      subtypeUsage: 'Облицювання громадських споруд',
      strength: '60 МПа',
      frostResistance: 'F100',
      buildingTitle: 'Колізей',
      buildingLocation: 'Рим, Італія',
      buildingYear: '80 р. н.е.',
      buildingImageUrl: '',
      buildingFact: 'Найбільша антична споруда з римського травертину.',
    });

    expect(valid.success).toBe(true);
  });

  it('відкладає оновлення значення у кастомному хуку useDebounce', () => {
    vi.useFakeTimers();

    function HookProbe({ value }: { value: string }) {
      const debounced = useDebounce(value, 300);
      return <span data-testid="debounced">{debounced}</span>;
    }

    const { rerender } = render(<HookProbe value="цег" />);
    expect(screen.getByTestId('debounced')).toHaveTextContent('цег');

    rerender(<HookProbe value="цегла" />);
    expect(screen.getByTestId('debounced')).toHaveTextContent('цег');

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByTestId('debounced')).toHaveTextContent('цегла');
  });

  it('відображає список матеріалів і обробляє порожній результат пошуку', async () => {
    mockedApi.getAll.mockResolvedValueOnce([mockBrick]);
    const user = userEvent.setup();

    renderWithProviders(<HomePage />);

    const headings = await screen.findAllByRole('heading', { name: 'Цегла' });
    expect(headings.length).toBeGreaterThan(0);
    expect(screen.getByText(/Глина/i)).toBeInTheDocument();

    mockedApi.getAll.mockResolvedValueOnce([]);
    const searchInput = screen.getByLabelText(/пошук за назвою/i);
    await user.type(searchInput, 'неіснуючийматеріал');
    await user.click(screen.getByRole('button', { name: 'Знайти' }));

    expect(
      await screen.findByText('За вашим запитом матеріалів не знайдено'),
    ).toBeInTheDocument();
  });

  it('показує стан помилки API та дозволяє повторити запит', async () => {
    mockedApi.getAll.mockRejectedValueOnce(new Error('Сервер недоступний'));
    const user = userEvent.setup();

    renderWithProviders(<HomePage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Не вдалося завантажити дані');

    mockedApi.getAll.mockResolvedValueOnce([mockBrick]);
    await user.click(screen.getByRole('button', { name: /спробувати ще раз/i }));

    const headings = await screen.findAllByRole('heading', { name: 'Цегла' });
    expect(headings.length).toBeGreaterThan(0);
  });

  it('валідує та надсилає POST-запит із форми React Hook Form + Zod', async () => {
    mockedApi.create.mockResolvedValueOnce({ ...mockBrick, id: '99', name: 'Саман' });
    const user = userEvent.setup();

    renderWithProviders(<AddMaterialPage />);

    await user.click(screen.getByRole('button', { name: 'Зберегти матеріал' }));
    expect(
      await screen.findByText('Назва повинна містити щонайменше 2 символи'),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText(/назва матеріалу/i), 'Саман');
    await user.type(
      screen.getByLabelText(/короткий опис/i),
      'Екологічний будівельний матеріал із глини та соломи.',
    );
    await user.type(screen.getByLabelText(/де використовується/i), 'Стіни екобудинків');
    await user.type(screen.getByLabelText(/головний компонент/i), 'Глина');
    await user.type(screen.getByLabelText(/роль компонента/i), 'Природне в’яжуче');
    await user.type(screen.getByLabelText(/назва різновиду/i), 'Легкий саман');
    await user.type(screen.getByLabelText(/застосування різновиду/i), 'Утеплення стін');
    await user.type(screen.getByLabelText(/назва будівлі/i), 'Хата-мазанка');
    await user.type(screen.getByLabelText(/локація/i), 'Полтавщина, Україна');
    await user.type(screen.getByLabelText(/рік \/ століття/i), 'XIX ст.');
    await user.type(
      screen.getByLabelText(/архітектурний факт/i),
      'Традиційне українське будівництво з високою теплоінерцією.',
    );

    await user.click(screen.getByRole('button', { name: 'Зберегти матеріал' }));
    expect(screen.getByLabelText(/назва матеріалу/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/назва матеріалу/i)).toHaveAttribute('aria-describedby', 'name-error');
    await waitFor(() => {
      expect(mockedApi.create).toHaveBeenCalledTimes(1);
    });
  });

  it(
    'не має порушень доступності (axe) на головній сторінці та формі додавання',
    async () => {
      mockedApi.getAll.mockResolvedValueOnce([mockBrick]);
      const homeRender = renderWithProviders(<HomePage />);
      const headings = await screen.findAllByRole('heading', { name: 'Цегла' });
      expect(headings.length).toBeGreaterThan(0);

      const homeAxe = await axe(homeRender.container, {
        rules: { 'color-contrast': { enabled: false } },
      });
      expect(homeAxe.violations).toEqual([]);
      homeRender.unmount();

      const addRender = renderWithProviders(<AddMaterialPage />);
      const addAxe = await axe(addRender.container, {
        rules: { 'color-contrast': { enabled: false } },
      });
      expect(addAxe.violations).toEqual([]);
    },
    15_000,
  );
});