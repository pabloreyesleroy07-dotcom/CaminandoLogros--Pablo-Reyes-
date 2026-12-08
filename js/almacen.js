const URL_API = 'http://localhost:3000';

// lee todos los registros de una coleccion con criterios opcionales en la url
export async function obtenerTodos(coleccion, parametros) {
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