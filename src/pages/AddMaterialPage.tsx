import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useInspector } from '../context/InspectorContext';
import { CATEGORY_LABELS } from '../data/seedMaterials';
import { useCreateMaterial } from '../hooks/useMaterials';
import type { CreateMaterialDto, MaterialCategory } from '../types/material';

export const createMaterialSchema = z.object({
  name: z.string().trim().min(2, 'Назва повинна містити щонайменше 2 символи'),
  category: z.enum(['masonry', 'concrete', 'wood', 'stone', 'glass']),
  shape: z.enum(['brick', 'block', 'beam', 'slab', 'pane']),
  density: z.string().trim().min(2, 'Вкажіть щільність, наприклад 1800 кг/м³'),
  colorHex: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'Оберіть коректний HEX-колір (#rrggbb)'),
  shortDescription: z
    .string()
    .trim()
    .min(15, 'Додайте опис (щонайменше 15 символів)'),
  applicationsText: z
    .string()
    .trim()
    .min(5, 'Вкажіть принаймні одну сферу застосування'),
  componentName: z
    .string()
    .trim()
    .min(2, 'Вкажіть головний компонент складу'),
  componentFormula: z.string().trim(),
  componentPercent: z
    .number()
    .refine((v) => !Number.isNaN(v), 'Введіть число від 1 до 100')
    .min(1, 'Мінімум 1%')
    .max(100, 'Максимум 100%'),
  componentRole: z.string().trim().min(4, 'Опишіть роль компонента'),
  subtypeName: z.string().trim().min(2, 'Вкажіть назву різновиду'),
  subtypeUsage: z.string().trim().min(4, 'Опишіть, де застосовується різновид'),
  strength: z.string().trim().min(2, 'Вкажіть марку міцності'),
  frostResistance: z.string().trim().min(2, 'Вкажіть морозостійкість'),
  buildingTitle: z.string().trim().min(2, 'Вкажіть назву споруди'),
  buildingLocation: z.string().trim().min(2, 'Вкажіть місто/країну'),
  buildingYear: z.string().trim().min(2, 'Вкажіть рік або століття'),
  buildingImageUrl: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || /^https?:\/\/.+/.test(val),
      'Посилання має починатися з http:// або https://',
    ),
  buildingFact: z.string().trim().min(10, 'Опишіть цікавий факт про будівлю'),
});

export type CreateMaterialFormValues = z.infer<typeof createMaterialSchema>;

export function AddMaterialPage() {
  const navigate = useNavigate();
  const createMutation = useCreateMaterial();
  const { notify } = useInspector();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CreateMaterialFormValues>({
    resolver: zodResolver(createMaterialSchema),
    defaultValues: {
      name: '',
      category: 'masonry',
      shape: 'brick',
      density: '1800 кг/м³',
      colorHex: '#b34b34',
      shortDescription: '',
      applicationsText: '',
      componentName: '',
      componentFormula: '',
      componentPercent: 70,
      componentRole: '',
      subtypeName: '',
      subtypeUsage: '',
      strength: 'M200',
      frostResistance: 'F100',
      buildingTitle: '',
      buildingLocation: '',
      buildingYear: '',
      buildingImageUrl: '',
      buildingFact: '',
    },
  });

  const onSubmit = async (values: CreateMaterialFormValues) => {
    const applications = values.applicationsText
      .split(/[\n,;]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    const remainingPercent = Math.max(0, 100 - values.componentPercent);
    const composition = [
      {
        component: values.componentName,
        formula: values.componentFormula || undefined,
        percentage: values.componentPercent,
        role: values.componentRole,
        color: values.colorHex,
      },
      ...(remainingPercent > 0
        ? [
            {
              component: 'Допоміжні мінерали та домішки',
              percentage: remainingPercent,
              role: 'Стабілізують структуру та технологічні властивості',
              color: '#9c9484',
            },
          ]
        : []),
    ];

    const payload: CreateMaterialDto = {
      name: values.name,
      category: values.category,
      shape: values.shape,
      density: values.density,
      colorHex: values.colorHex,
      shortDescription: values.shortDescription,
      applications,
      composition,
      subtypes: [
        {
          id: `sub-${Date.now()}`,
          name: values.subtypeName,
          usage: values.subtypeUsage,
          strength: values.strength,
          frostResistance: values.frostResistance,
          thermalConductivity: '0.65 Вт/(м·К)',
          colorHex: values.colorHex,
          roughness: 0.75,
        },
      ],
      buildingExamples: [
        {
          id: `bld-${Date.now()}`,
          title: values.buildingTitle,
          location: values.buildingLocation,
          year: values.buildingYear,
          subtypeUsed: values.subtypeName,
          imageUrl: values.buildingImageUrl,
          fact: values.buildingFact,
        },
      ],
    };

    try {
      const created = await createMutation.mutateAsync(payload);
      notify(`Матеріал «${created.name}» збережено в API!`, 'success');
      navigate(`/materials/${created.id}`);
    } catch {
      notify('Помилка під час збереження матеріалу в API', 'error');
    }
  };

  const inputClass =
    'mt-1 w-full rounded-xl border border-sand-border bg-sand-bg px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none';

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold text-ink sm:text-3xl">
        Додати новий архітектурний матеріал
      </h1>
      <p className="mt-1 text-sm text-ink-muted">
        Запис одразу надсилається у публічний REST API (POST) та з’являється в 3D-атласі.
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mt-6 space-y-6 rounded-3xl border border-sand-border bg-sand-card p-6 sm:p-8"
      >
        <fieldset className="space-y-4">
          <legend className="text-base font-bold text-ink">
            1. Основна інформація
          </legend>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="block text-xs font-medium text-ink">
                Назва матеріалу *
              </label>
              <input id="name" type="text" {...register('name')} className={inputClass} />
              {errors.name && (
                <p role="alert" className="mt-1 text-xs text-terracotta">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="category" className="block text-xs font-medium text-ink">
                Категорія *
              </label>
              <select id="category" {...register('category')} className={inputClass}>
                {(Object.keys(CATEGORY_LABELS) as MaterialCategory[]).map((key) => (
                  <option key={key} value={key}>
                    {CATEGORY_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="shape" className="block text-xs font-medium text-ink">
                Форма 3D-зразка *
              </label>
              <select id="shape" {...register('shape')} className={inputClass}>
                <option value="brick">Цеглина</option>
                <option value="block">Блок</option>
                <option value="beam">Брус</option>
                <option value="slab">Кам’яна плита</option>
                <option value="pane">Скляна панель</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="density" className="block text-xs font-medium text-ink">
                  Щільність *
                </label>
                <input
                  id="density"
                  type="text"
                  {...register('density')}
                  className={inputClass}
                />
                {errors.density && (
                  <p role="alert" className="mt-1 text-xs text-terracotta">
                    {errors.density.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="colorHex" className="block text-xs font-medium text-ink">
                  Колір 3D *
                </label>
                <input
                  id="colorHex"
                  type="color"
                  {...register('colorHex')}
                  className="mt-1 h-[38px] w-full cursor-pointer rounded-xl border border-sand-border bg-sand-bg p-1"
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="shortDescription" className="block text-xs font-medium text-ink">
              Короткий опис *
            </label>
            <textarea
              id="shortDescription"
              rows={2}
              {...register('shortDescription')}
              className={inputClass}
            />
            {errors.shortDescription && (
              <p role="alert" className="mt-1 text-xs text-terracotta">
                {errors.shortDescription.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="applicationsText" className="block text-xs font-medium text-ink">
              Де використовується (через кому) *
            </label>
            <input
              id="applicationsText"
              type="text"
              placeholder="Фасади, арки, тримальні стіни"
              {...register('applicationsText')}
              className={inputClass}
            />
            {errors.applicationsText && (
              <p role="alert" className="mt-1 text-xs text-terracotta">
                {errors.applicationsText.message}
              </p>
            )}
          </div>
        </fieldset>

        <fieldset className="space-y-4 border-t border-sand-border pt-5">
          <legend className="text-base font-bold text-ink">
            2. Хімічний / матеріальний склад
          </legend>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="componentName" className="block text-xs font-medium text-ink">
                Головний компонент *
              </label>
              <input
                id="componentName"
                type="text"
                placeholder="Вапняк / Глина"
                {...register('componentName')}
                className={inputClass}
              />
              {errors.componentName && (
                <p role="alert" className="mt-1 text-xs text-terracotta">
                  {errors.componentName.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="componentFormula" className="block text-xs font-medium text-ink">
                Формула (необов’язково)
              </label>
              <input
                id="componentFormula"
                type="text"
                placeholder="CaCO₃"
                {...register('componentFormula')}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="componentPercent" className="block text-xs font-medium text-ink">
                Частка (%) *
              </label>
              <input
                id="componentPercent"
                type="number"
                min={1}
                max={100}
                {...register('componentPercent', { valueAsNumber: true })}
                className={inputClass}
              />
              {errors.componentPercent && (
                <p role="alert" className="mt-1 text-xs text-terracotta">
                  {errors.componentPercent.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="componentRole" className="block text-xs font-medium text-ink">
              Роль компонента *
            </label>
            <input
              id="componentRole"
              type="text"
              placeholder="Забезпечує міцність і стійкість до вологи"
              {...register('componentRole')}
              className={inputClass}
            />
            {errors.componentRole && (
              <p role="alert" className="mt-1 text-xs text-terracotta">
                {errors.componentRole.message}
              </p>
            )}
          </div>
        </fieldset>

        <fieldset className="space-y-4 border-t border-sand-border pt-5">
          <legend className="text-base font-bold text-ink">
            3. Різновид і приклад будівлі
          </legend>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="subtypeName" className="block text-xs font-medium text-ink">
                Назва різновиду *
              </label>
              <input id="subtypeName" type="text" {...register('subtypeName')} className={inputClass} />
              {errors.subtypeName && (
                <p role="alert" className="mt-1 text-xs text-terracotta">
                  {errors.subtypeName.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="subtypeUsage" className="block text-xs font-medium text-ink">
                Застосування різновиду *
              </label>
              <input id="subtypeUsage" type="text" {...register('subtypeUsage')} className={inputClass} />
              {errors.subtypeUsage && (
                <p role="alert" className="mt-1 text-xs text-terracotta">
                  {errors.subtypeUsage.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="strength" className="block text-xs font-medium text-ink">
                Міцність *
              </label>
              <input id="strength" type="text" {...register('strength')} className={inputClass} />
              {errors.strength && (
                <p role="alert" className="mt-1 text-xs text-terracotta">
                  {errors.strength.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="frostResistance" className="block text-xs font-medium text-ink">
                Морозостійкість *
              </label>
              <input
                id="frostResistance"
                type="text"
                {...register('frostResistance')}
                className={inputClass}
              />
              {errors.frostResistance && (
                <p role="alert" className="mt-1 text-xs text-terracotta">
                  {errors.frostResistance.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="buildingTitle" className="block text-xs font-medium text-ink">
                Назва будівлі *
              </label>
              <input id="buildingTitle" type="text" {...register('buildingTitle')} className={inputClass} />
              {errors.buildingTitle && (
                <p role="alert" className="mt-1 text-xs text-terracotta">
                  {errors.buildingTitle.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="buildingLocation" className="block text-xs font-medium text-ink">
                Локація *
              </label>
              <input
                id="buildingLocation"
                type="text"
                placeholder="Київ, Україна"
                {...register('buildingLocation')}
                className={inputClass}
              />
              {errors.buildingLocation && (
                <p role="alert" className="mt-1 text-xs text-terracotta">
                  {errors.buildingLocation.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="buildingYear" className="block text-xs font-medium text-ink">
                Рік / століття *
              </label>
              <input id="buildingYear" type="text" {...register('buildingYear')} className={inputClass} />
              {errors.buildingYear && (
                <p role="alert" className="mt-1 text-xs text-terracotta">
                  {errors.buildingYear.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="buildingImageUrl" className="block text-xs font-medium text-ink">
              URL фото будівлі (необов’язково)
            </label>
            <input
              id="buildingImageUrl"
              type="url"
              placeholder="https://..."
              {...register('buildingImageUrl')}
              className={inputClass}
            />
            {errors.buildingImageUrl && (
              <p role="alert" className="mt-1 text-xs text-terracotta">
                {errors.buildingImageUrl.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="buildingFact" className="block text-xs font-medium text-ink">
              Архітектурний факт *
            </label>
            <textarea
              id="buildingFact"
              rows={2}
              {...register('buildingFact')}
              className={inputClass}
            />
            {errors.buildingFact && (
              <p role="alert" className="mt-1 text-xs text-terracotta">
                {errors.buildingFact.message}
              </p>
            )}
          </div>
        </fieldset>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSubmitting || createMutation.isPending}
            className="rounded-xl bg-terracotta px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
          >
            {isSubmitting || createMutation.isPending
              ? 'Зберігаємо в API...'
              : 'Зберегти матеріал'}
          </button>
        </div>
      </form>
    </div>
  );
}