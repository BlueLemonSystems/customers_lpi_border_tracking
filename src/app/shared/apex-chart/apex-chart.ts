import { Component, DestroyRef, ElementRef, effect, inject, input, viewChild } from '@angular/core';
import type { ApexOptions } from 'apexcharts';

/**
 * Gráfica de ApexCharts (la librería que usa el dashboard del template Admina).
 * Se carga bajo demanda y se vuelve a dibujar cuando cambian las opciones.
 */
@Component({
  selector: 'app-apex-chart',
  template: `<div #host></div>`,
})
export class ApexChart {
  readonly options = input.required<ApexOptions>();

  private readonly host = viewChild.required<ElementRef<HTMLDivElement>>('host');
  private chart: { destroy(): void } | null = null;
  private destroyed = false;

  constructor() {
    effect(() => {
      const options = this.options();
      const element = this.host().nativeElement;
      void this.render(element, options);
    });
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.chart?.destroy();
    });
  }

  private async render(element: HTMLElement, options: ApexOptions): Promise<void> {
    const { default: ApexCharts } = await import('apexcharts');
    if (this.destroyed) return;
    this.chart?.destroy();
    const chart = new ApexCharts(element, options);
    this.chart = chart;
    await chart.render();
  }
}
