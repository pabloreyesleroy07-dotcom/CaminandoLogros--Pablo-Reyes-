import { Vista } from './vista.js';

// vista que se muestra cuando la ruta del hash no existe
export class VistaNoEncontrada extends Vista {
  constructor() {
    super('Página no encontrada');
  }

  plantilla() {
    return `
      <section class="panel" aria-labelledby="titulo-no-encontrada">
        <h1 id="titulo-no-encontrada">Página no encontrada</h1>
        <p>La dirección que has abierto no existe dentro de CaminandoLogros.</p>
        <div class="panel__actions">
          <a href="#/explorar" class="button">Volver a explorar</a>
        </div>
      </section>
    `;
  }
}
