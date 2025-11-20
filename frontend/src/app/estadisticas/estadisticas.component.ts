import { Component, ElementRef, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { EstadisticasService } from './estadisticas.service';
import { AppDrawerComponent } from '../app-drawer/app-drawer.component';

declare const Chart: any;

@Component({
  selector: 'app-estadisticas',
  standalone: true,
  imports: [CommonModule, RouterModule, AppDrawerComponent],
  templateUrl: './estadisticas.component.html',
  styleUrls: ['./estadisticas.component.css']
})
export class EstadisticasComponent implements OnInit, AfterViewInit {
  @ViewChild('ingresosMesCanvas') ingresosMesCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('distribPlanesCanvas') distribPlanesCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('clientesEstadoCanvas') clientesEstadoCanvas!: ElementRef<HTMLCanvasElement>;

  ingresosMes: Array<{ mes: string; monto: number }> = [];
  distribPlanes: Array<{ nombre: string; cantidad: number }> = [];
  clientesEstado: Array<{ estado: string; cantidad: number }> = [];

  private viewReady = false;
  private chartBar: any = null;
  private chartDoughnut: any = null;
  private chartPie: any = null;
  mostrarSidebar = false;

  toggleSidebar() {
    this.mostrarSidebar = !this.mostrarSidebar;
  }

  logout() {
    // placeholder: implement logout behaviour if needed
    this.mostrarSidebar = false;
  }

  constructor(private estadisticasService: EstadisticasService) {}

  ngOnInit(): void {
    this.estadisticasService.ingresosPorMes().subscribe(res => {
      // Backend returns mes (number) and anio; convert to short month name
      const monthNames = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
      this.ingresosMes = res.map(r => ({ mes: monthNames[(r.mes || 1) - 1] ?? String(r.mes), monto: r.monto }));
      if (this.viewReady) this.renderCharts();
    });

    this.estadisticasService.distribucionPlanes().subscribe(res => {
      this.distribPlanes = res.map(r => ({ nombre: r.nombre, cantidad: r.cantidad }));
      if (this.viewReady) this.renderCharts();
    });

    this.estadisticasService.clientesPorEstado().subscribe(res => {
      this.clientesEstado = res.map(r => ({ estado: r.estado, cantidad: r.cantidad }));
      if (this.viewReady) this.renderCharts();
    });
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    // If data already loaded, render charts
    if (this.ingresosMes.length || this.distribPlanes.length || this.clientesEstado.length) {
      this.renderCharts();
    }
  }

  private renderCharts(): void {
    // Colores asociados al proyecto
    const green = '#4CAF50';
    const greenLight = '#A5D6A7';
    const gray = '#6B7280';
    const orange = '#F59E0B';

    // Destruir instancias previas de Chart.js para evitar solapamiento
    try { if (this.chartBar) { this.chartBar.destroy(); this.chartBar = null; } } catch (e) { }
    try { if (this.chartDoughnut) { this.chartDoughnut.destroy(); this.chartDoughnut = null; } } catch (e) { }
    try { if (this.chartPie) { this.chartPie.destroy(); this.chartPie = null; } } catch (e) { }

    // Ingresos por Mes (bar)
    const canvasBar = this.ingresosMesCanvas.nativeElement as HTMLCanvasElement;
    const ctxBar = canvasBar.getContext('2d');
    if (ctxBar) {
      canvasBar.style.height = '300px';
      canvasBar.width = canvasBar.clientWidth;
      canvasBar.height = 300;
      this.chartBar = new Chart(ctxBar, {
      type: 'bar',
      data: {
        labels: this.ingresosMes.map(i => i.mes),
        datasets: [
          {
            label: 'Ingresos',
            data: this.ingresosMes.map(i => i.monto),
            backgroundColor: green,
            borderRadius: 8
          }
        ]
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: { grid: { color: '#eee' } }
        }
      }
      });
    }

    // Distribución de Planes (doughnut)
    const canvasPie = this.distribPlanesCanvas.nativeElement as HTMLCanvasElement;
    const ctxPie = canvasPie.getContext('2d');
    if (ctxPie) {
      canvasPie.style.height = '300px';
      canvasPie.width = canvasPie.clientWidth;
      canvasPie.height = 300;
      this.chartDoughnut = new Chart(ctxPie, {
      type: 'doughnut',
      data: {
        labels: this.distribPlanes.map(p => p.nombre),
        datasets: [
          {
            data: this.distribPlanes.map(p => p.cantidad),
            backgroundColor: [green, gray, orange]
          }
        ]
      },
      options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
      });
    }

    // Clientes: activos, deuda, inactivos (pie)
    const canvasClients = this.clientesEstadoCanvas.nativeElement as HTMLCanvasElement;
    const ctxClients = canvasClients.getContext('2d');
    if (ctxClients) {
      canvasClients.style.height = '300px';
      canvasClients.width = canvasClients.clientWidth;
      canvasClients.height = 300;
      this.chartPie = new Chart(ctxClients, {
      type: 'pie',
      data: {
        labels: this.clientesEstado.map(c => c.estado),
        datasets: [
          {
            data: this.clientesEstado.map(c => c.cantidad),
            backgroundColor: [green, orange, gray]
          }
        ]
      },
      options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
      });
    }
  }

  generarReporteIngresos(): void {
    const encabezados = ['Mes', 'Monto'];
    const filas = this.ingresosMes.map(i => [i.mes, i.monto.toString()]);
    // Use semicolon as separator for Spanish locales (Excel on Windows often expects ';')
    const isSpanish = typeof navigator !== 'undefined' && navigator.language && navigator.language.startsWith('es');
    const delimiter = isSpanish ? ';' : ',';
    // Excel recognizes a first-line hint like "sep=;" to force the separator when opening directly
    const sepHint = delimiter === ';' ? 'sep=;\n' : '';
    const csvBody = [encabezados, ...filas].map(r => r.join(delimiter)).join('\n');
    // Prepend UTF-8 BOM to help Excel detect encoding and optional sep hint
    const csv = '\uFEFF' + sepHint + csvBody;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'reporte_ingresos.csv';
    link.click();
    URL.revokeObjectURL(url);
  }
}
