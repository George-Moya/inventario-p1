import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductosService } from '../../services/productos';

@Component({
  selector: 'app-producto-formulario',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './producto-formulario.html'
})
export class ProductoFormulario {
  private servicio = inject(ProductosService);
  private ruta = inject(ActivatedRoute);
  private router = inject(Router);

  id = Number(this.ruta.snapshot.paramMap.get('id'));
  editando = this.id > 0;
  error = '';

  formulario = new FormGroup({
    nombre: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)]
    }),
    categoria: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    precio: new FormControl(1, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0.01)]
    }),
    stock: new FormControl(0, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0)]
    })
  });

  constructor() {
    if (this.editando) {
      this.servicio.buscar(this.id).subscribe({
        next: (producto) => this.formulario.patchValue(producto),
        error: () => (this.error = 'El producto no existe.')
      });
    }
  }

  guardar(): void {
    if (this.formulario.invalid || this.error) {
      this.formulario.markAllAsTouched();
      return;
    }
    const datos = this.formulario.getRawValue();
    const peticion = this.editando
      ? this.servicio.actualizar(this.id, datos)
      : this.servicio.crear(datos);

    peticion.subscribe({
      next: () => this.router.navigate(['/productos']),
      error: () => (this.error = 'Error al guardar en el servidor.')
    });
  }
}