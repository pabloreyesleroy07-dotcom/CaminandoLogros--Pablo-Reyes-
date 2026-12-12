const URL_API = 'http://localhost:3000';
const ES_LOCAL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

// en despliegues estaticos (github pages / vercel) lee db.json en solo lectura
async function leerColeccionEstatica(coleccion) {
  const respuesta = await fetch('db.json', { method: 'GET' });

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al cargar db.json`);
  }

  const datos = await respuesta.json();
  return datos[coleccion] || [];
}

// lee todos los registros de una coleccion con criterios opcionales en la url
export async function obtenerTodos(coleccion, parametros) {
  if (!ES_LOCAL) {
    let lista = await leerColeccionEstatica(coleccion);

    if (parametros) {
      const q = parametros.get('q');
      const genero = parametros.get('genero');
      const juegoId = parametros.get('juegoId');
      const campoOrden = parametros.get('_sort');
      const direccion = parametros.get('_order') || 'asc';

      if (q) {
        const texto = q.toLowerCase();
        lista = lista.filter((item) => Object.values(item).join(' ').toLowerCase().includes(texto));
      }
      if (genero) {
        lista = lista.filter((item) => item.genero === genero);
      }
      if (juegoId !== null) {
        lista = lista.filter((item) => Number(item.juegoId) === Number(juegoId));
      }
      if (campoOrden) {
        lista = [...lista].sort((a, b) => {
          const va = a[campoOrden];
          const vb = b[campoOrden];
          const cmp = typeof va === 'number' && typeof vb === 'number'
            ? va - vb
            : String(va).localeCompare(String(vb), 'es');
          return direccion === 'desc' ? -cmp : cmp;
        });
      }
    }

    return lista;
  }

  const consulta = parametros && parametros.toString() ? `?${parametros.toString()}` : '';
  const respuesta = await fetch(`${URL_API}/${coleccion}${consulta}`, {
    method: 'GET'
  });

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al obtener ${coleccion}`);
  }

  return respuesta.json();
}

// busca y devuelve un unico registro por su id
export async function obtenerPorId(coleccion, id) {
  if (!ES_LOCAL) {
    const lista = await leerColeccionEstatica(coleccion);
    const encontrado = lista.find((item) => Number(item.id) === Number(id));

    if (!encontrado) {
      throw new Error(`Error 404 al obtener el registro ${id} de ${coleccion}`);
    }

    return encontrado;
  }

  const respuesta = await fetch(`${URL_API}/${coleccion}/${id}`, {
    method: 'GET'
  });

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al obtener el registro ${id} de ${coleccion}`);
  }

  return respuesta.json();
}

// crea un nuevo registro en el servidor (json-server genera el id)
export async function crear(coleccion, dato) {
  const respuesta = await fetch(`${URL_API}/${coleccion}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dato)
  });

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al crear en ${coleccion}`);
  }

  return respuesta.json();
}

// sustituye los datos del registro que coincide con el id
export async function actualizar(coleccion, id, dato) {
  const respuesta = await fetch(`${URL_API}/${coleccion}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dato)
  });

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al actualizar ${id} en ${coleccion}`);
  }

  return respuesta.json();
}

// elimina el registro que coincide con el id
export async function borrar(coleccion, id) {
  const respuesta = await fetch(`${URL_API}/${coleccion}/${id}`, {
    method: 'DELETE'
  });

  if (!respuesta.ok) {
    throw new Error(`Error ${respuesta.status} al borrar ${id} en ${coleccion}`);
  }

  return respuesta.json();
}