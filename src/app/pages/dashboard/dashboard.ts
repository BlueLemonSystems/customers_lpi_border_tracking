import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, CUSTOM_ELEMENTS_SCHEMA, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { ApexOptions } from 'apexcharts';
import { AuthService } from '../../core/auth/auth.service';
import { ApexChart } from '../../shared/apex-chart/apex-chart';
import { EmbarqueDocuments } from '../../features/embarques/embarque-documents/embarque-documents';
import { PORTAL } from '../../portal.config';
import { DashboardEmbarque, DashboardFilters, DashboardService, EmbarquesSummary, LabelCount } from './dashboard.service';

type StatusFilter = 'all' | 'completed' | 'pending';

/** Colores del template Admina (primary, success, warning, danger, cyan). */
const COLORS = {
  primary: '#4F46E5',
  completed: '#22C55E',
  pending: '#F59E0B',
  danger: '#F87171',
  cyan: '#06B6D4',
  text: '#64748B',
  grid: '#E5E7EB',
};

const EMPTY_FILTERS: DashboardFilters = { from: '', to: '', embid: null };

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Home del portal: el dashboard de embarques del sistema LPI, solo con los embarques de la entidad
 * del contacto (completados = los 13 campos capturados; pendientes = falta alguno).
 */
@Component({
  selector: 'app-dashboard',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [FormsModule, DatePipe, DecimalPipe, ApexChart, EmbarqueDocuments],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  protected readonly auth = inject(AuthService);
  private readonly service = inject(DashboardService);

  protected readonly portal = PORTAL;
  protected readonly documentsOf = signal<DashboardEmbarque | null>(null);
  protected readonly summary = signal<EmbarquesSummary | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal(false);

  /** Filtros del formulario y los que ya se aplicaron a los datos mostrados. */
  protected readonly filters = signal<DashboardFilters>({ ...EMPTY_FILTERS });
  protected readonly applied = signal<DashboardFilters>({ ...EMPTY_FILTERS });
  protected readonly filterErrors = signal<Record<string, string>>({});
  protected readonly activeFilters = computed(() => {
    const f = this.applied();
    return Object.values(f).filter((value) => value !== null && value !== '').length;
  });

  /** Subtítulo de la gráfica por mes según el rango aplicado. */
  protected readonly periodLabel = computed(() => {
    const months = this.summary()?.monthly ?? [];
    if (!months.length) return '';
    const { from, to } = this.applied();
    if (!from && !to) return 'Completados y pendientes de los últimos 12 meses';
    return `Completados y pendientes de ${this.monthLabel(months[0].month)} a ${this.monthLabel(months[months.length - 1].month)}`;
  });

  protected readonly filter = signal<StatusFilter>('all');
  protected readonly search = signal('');

  /** Top clientes / carriers, sin el de la propia entidad (siempre sería ella misma). */
  protected readonly tops = computed(() => {
    const s = this.summary();
    if (!s) return [];
    return [
      { key: 'customers', title: 'Top clientes', icon: 'ph-users-three', items: s.topCustomers, color: 'bg-primary-600' },
      { key: 'carriers', title: 'Top carriers', icon: 'ph-truck', items: s.topCarriers, color: 'bg-cyan' },
    ].filter((block) => block.key !== PORTAL.hideTop);
  });

  protected readonly statCards = computed(() => {
    const t = this.summary()?.totals;
    if (!t) return [];
    return [
      { title: 'Total Embarques', value: t.total, note: 'Activos', icon: 'ph-truck-trailer', tone: 'primary' },
      { title: 'Completados', value: t.completed, note: `${t.completionRate}% del total`, icon: 'ph-check-circle', tone: 'success' },
      { title: 'Pendientes', value: t.pending, note: 'Con campos por capturar', icon: 'ph-hourglass-medium', tone: 'warning' },
      { title: 'Documentos', value: t.documents, note: 'Archivos cargados', icon: 'ph-files', tone: 'cyan' },
    ];
  });

  protected readonly rows = computed(() => {
    const text = this.search().trim().toLowerCase();
    return (this.summary()?.recent ?? []).filter((row) => {
      if (this.filter() === 'completed' && !row.completed) return false;
      if (this.filter() === 'pending' && row.completed) return false;
      if (!text) return true;
      return [row.embid, row.embEntry, row.embPedimento, row.embCarrier, row.embCliente, row.embShipper, row.embConsignatario]
        .some((value) => String(value ?? '').toLowerCase().includes(text));
    });
  });

  protected readonly counts = computed(() => {
    const recent = this.summary()?.recent ?? [];
    const completed = recent.filter((r) => r.completed).length;
    return { all: recent.length, completed, pending: recent.length - completed };
  });

  protected readonly statusSplit = computed(() => {
    const t = this.summary()?.totals;
    const total = t?.total ?? 0;
    const pct = (n: number) => (total ? Math.round((n * 100) / total) : 0);
    return [
      { label: 'Completados', value: t?.completed ?? 0, pct: pct(t?.completed ?? 0), color: COLORS.completed },
      { label: 'Pendientes', value: t?.pending ?? 0, pct: pct(t?.pending ?? 0), color: COLORS.pending },
    ];
  });

  protected readonly monthlyChart = computed<ApexOptions | null>(() => {
    const s = this.summary();
    if (!s) return null;
    return {
      chart: { type: 'bar', height: 300, stacked: true, toolbar: { show: false }, fontFamily: 'inherit' },
      series: [
        { name: 'Completados', data: s.monthly.map((m) => m.completed) },
        { name: 'Pendientes', data: s.monthly.map((m) => m.pending) },
      ],
      colors: [COLORS.completed, COLORS.pending],
      plotOptions: { bar: { columnWidth: '40%', borderRadius: 4, borderRadiusApplication: 'end', borderRadiusWhenStacked: 'last' } },
      dataLabels: { enabled: false },
      legend: { position: 'top', horizontalAlign: 'right' },
      grid: { borderColor: COLORS.grid, strokeDashArray: 4 },
      xaxis: {
        categories: s.monthly.map((m) => this.monthLabel(m.month)),
        labels: { style: { colors: COLORS.text } },
        axisBorder: { show: false },
        axisTicks: { show: false },
      },
      yaxis: {
        tickAmount: this.ticks(Math.max(...s.monthly.map((m) => m.completed + m.pending))),
        labels: { style: { colors: COLORS.text }, formatter: (v: number) => String(Math.round(v)) },
      },
      tooltip: { y: { formatter: (v: number) => `${v} embarques` } },
    };
  });

  protected readonly statusChart = computed<ApexOptions | null>(() => {
    const t = this.summary()?.totals;
    if (!t) return null;
    return {
      chart: { type: 'donut', height: 240, fontFamily: 'inherit' },
      series: [t.completed, t.pending],
      labels: ['Completados', 'Pendientes'],
      colors: [COLORS.completed, COLORS.pending],
      legend: { show: false },
      dataLabels: { enabled: false },
      stroke: { width: 0 },
      plotOptions: {
        pie: {
          donut: {
            size: '72%',
            labels: {
              show: true,
              total: { show: true, label: 'Completado', formatter: () => `${t.completionRate}%` },
            },
          },
        },
      },
    };
  });

  protected readonly missingChart = computed<ApexOptions | null>(() => {
    const s = this.summary();
    if (!s) return null;
    const fields = [...s.missingFields].sort((a, b) => b.count - a.count);
    return {
      chart: { type: 'bar', height: 360, toolbar: { show: false }, fontFamily: 'inherit' },
      series: [{ name: 'Embarques sin capturar', data: fields.map((f) => f.count) }],
      colors: [COLORS.danger],
      plotOptions: { bar: { horizontal: true, barHeight: '55%', borderRadius: 4, borderRadiusApplication: 'end' } },
      dataLabels: { enabled: false },
      grid: { borderColor: COLORS.grid, strokeDashArray: 4 },
      xaxis: {
        categories: fields.map((f) => f.field),
        tickAmount: this.ticks(Math.max(...fields.map((f) => f.count))),
        labels: { style: { colors: COLORS.text }, formatter: (v: string) => String(Math.round(Number(v))) },
      },
      yaxis: { labels: { style: { colors: COLORS.text } } },
    };
  });

  protected readonly rojoVerdeChart = computed<ApexOptions | null>(() => {
    const items = this.summary()?.rojoVerde ?? [];
    if (!items.length) return null;
    return {
      chart: { type: 'pie', height: 240, fontFamily: 'inherit' },
      series: items.map((i) => i.total),
      labels: items.map((i) => i.label),
      colors: items.map((i) => this.rojoVerdeColor(i.label)),
      legend: { position: 'bottom' },
      stroke: { width: 0 },
    };
  });

  constructor() {
    this.load();
  }

  protected setFilter<K extends keyof DashboardFilters>(key: K, value: DashboardFilters[K]): void {
    this.filters.update((f) => ({ ...f, [key]: value }));
  }

  protected setEmbid(value: string): void {
    const digits = value.replace(/\D/g, '');
    this.setFilter('embid', digits ? Number(digits) : null);
  }

  /** Aplica los filtros del formulario (fechas validadas también en la API). */
  protected apply(): void {
    const f = this.filters();
    if (f.from && f.to && f.from > f.to) {
      this.filterErrors.set({ to: 'The end date must be on or after the start date.' });
      return;
    }
    this.applied.set({ ...f });
    this.load();
  }

  protected clear(): void {
    this.filters.set({ ...EMPTY_FILTERS });
    this.applied.set({ ...EMPTY_FILTERS });
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.filterErrors.set({});
    this.service.embarques(this.applied()).subscribe({
      next: (summary) => {
        this.summary.set(summary);
        this.loading.set(false);
      },
      error: (err: { status?: number; error?: { data?: Record<string, string> } }) => {
        this.loading.set(false);
        if (err.status === 422 && err.error?.data) {
          this.filterErrors.set(err.error.data);
          return;
        }
        this.error.set(true);
      },
    });
  }

  protected progress(row: DashboardEmbarque): number {
    const total = this.summary()?.fieldsTotal ?? 13;
    return Math.round((row.filled * 100) / total);
  }

  protected share(item: LabelCount, items: LabelCount[]): number {
    const max = Math.max(...items.map((i) => i.total), 1);
    return Math.round((item.total * 100) / max);
  }

  /** Marcas del eje para conteos (sin repetir números cuando los valores son chicos). */
  private ticks(max: number): number {
    return Math.max(1, Math.min(max, 5));
  }

  private monthLabel(month: string): string {
    const [year, m] = month.split('-');
    return `${MONTHS[Number(m) - 1]} ${year.slice(2)}`;
  }

  private rojoVerdeColor(label: string): string {
    const value = label.toUpperCase();
    if (value.includes('ROJO')) return COLORS.danger;
    if (value.includes('VERDE')) return COLORS.completed;
    return '#CBD5E1';
  }
}
