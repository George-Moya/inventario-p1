import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductosService } from '../../services/productos';
import { Producto } from '../../models/producto';
import { ProductoTarjeta } from '../../components/producto-tarjeta/producto-tarjeta';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [RouterLink, FormsModule, ProductoTarjeta],
  templateUrl: './productos.html',
  styleUrl: './productos.css'
})
export class Productos {
  private servicio = inject(ProductosService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  productos: Producto[] = [];
  filtro = '';

  constructor() {
    this.cargar();
  }

  cargar() {
    this.servicio.listar().subscribe({
      next: (datos) => {
        this.productos = datos;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar productos:', err)
    });
  }

  get visibles(): Producto[] {
    const texto = this.filtro.toLowerCase().trim();
    return this.productos.filter(p => p.nombre.toLowerCase().includes(texto));
  }

  get valorTotal(): number {
    return this.productos.reduce((acc, p) => acc + p.precio * p.stock, 0);
  }

  irEditar(id: number) {
    this.router.navigate(['/productos/editar', id]);
  }

  eliminar(id: number) {
    this.servicio.eliminar(id).subscribe({
      next: () => this.cargar()
    });
  }
}