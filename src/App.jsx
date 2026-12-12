
import { useEffect, useState } from 'react';
import './App.css';

function App() {
  const [username, setUsername] = useState('Facebook');
  const [usuario, setUsuario] = useState(null);
  const [repositorios, setRepositorios] = useState([]);
  const [repositorioSeleccionado, setRepositorioSeleccionado] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);
  const [error, setError] = useState('');
  const [busquedaRealizada, setBusquedaRealizada] = useState(false);

  const consultarUsuario = async (nombre = username) => {
    if (!nombre.trim()) {
      setError('Ingrese un nombre de usuario.');
      return;
    }

    setCargando(true);
    setError('');
    setUsuario(null);
    setRepositorios([]);
    setRepositorioSeleccionado(null);
    setBusquedaRealizada(false);

    try {
      const respuestaUsuario = await fetch(
        `https://api.github.com/users/${nombre.trim()}`
      );

      if (respuestaUsuario.status === 404) {
        throw new Error('El usuario de GitHub no existe.');
      }

      if (!respuestaUsuario.ok) {
        throw new Error('No se pudo consultar el usuario.');
      }

      const datosUsuario = await respuestaUsuario.json();
      setUsuario(datosUsuario);

      const respuestaRepositorios = await fetch(
        `https://api.github.com/users/${nombre.trim()}/repos?sort=updated&per_page=100`
      );

      if (!respuestaRepositorios.ok) {
        throw new Error('No se pudieron cargar los repositorios.');
      }

      const datosRepositorios = await respuestaRepositorios.json();
      setRepositorios(datosRepositorios);
      setBusquedaRealizada(true);
    } catch (error) {
      setError(error.message);
    } finally {
      setCargando(false);
    }
  };

  const consultarDetalle = async (repositorio) => {
    setCargandoDetalle(true);
    setRepositorioSeleccionado(null);
    setError('');

    try {
      const respuesta = await fetch(repositorio.url);

      if (!respuesta.ok) {
        throw new Error('No se pudo consultar el detalle del repositorio.');
      }

      const detalle = await respuesta.json();
      setRepositorioSeleccionado(detalle);
    } catch (error) {
      setError(error.message);
    } finally {
      setCargandoDetalle(false);
    }
  };

  useEffect(() => {
    consultarUsuario('Facebook');
  }, []);

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-PE');
  };

  return (
    <div className="app">
      <header className="header">
        <div className="container">
          <h1>Portal de Transparencia Técnica</h1>
          <p>Matrícula: U24313990</p>
          <p>Estudiante: Mendoza Rojas Cristhian Joel</p>
        </div>
      </header>

      <main className="container contenido">
        <section className="panel">
          <h2>Consulta de GitHub</h2>

          <form
            className="busqueda"
            onSubmit={(e) => {
              e.preventDefault();
              consultarUsuario();
            }}
          >
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Nombre de usuario de GitHub"
            />

            <button type="submit" disabled={cargando}>
              Consultar
            </button>
          </form>
        </section>

        {cargando && (
          <div className="mensaje">Consultando información...</div>
        )}

        {error && (
          <div className="error">{error}</div>
        )}

        {usuario && !cargando && (
          <section className="perfil">
            <img src={usuario.avatar_url} alt="Avatar de GitHub" />

            <div>
              <h2>{usuario.name || usuario.login}</h2>
              <p>@{usuario.login}</p>
              <p>{usuario.bio || 'Sin descripción disponible.'}</p>
              <a href={usuario.html_url} target="_blank" rel="noreferrer">
                Ver perfil de GitHub
              </a>
            </div>
          </section>
        )}

        {usuario && !cargando && (
          <section className="panel">
            <h2>Repositorios públicos</h2>

            {repositorios.length === 0 && busquedaRealizada && (
              <p className="mensaje">
                Este usuario no tiene repositorios públicos.
              </p>
            )}

            <div className="repositorios">
              {repositorios.map((repo) => (
                <button
                  className="repositorio"
                  key={repo.id}
                  onClick={() => consultarDetalle(repo)}
                >
                  <strong>{repo.name}</strong>
                  <span>{repo.description || 'Sin descripción'}</span>
                  <small>
                    ★ {repo.stargazers_count} | Forks: {repo.forks_count}
                  </small>
                </button>
              ))}
            </div>
          </section>
        )}

        {cargandoDetalle && (
          <div className="mensaje">Cargando detalle del repositorio...</div>
        )}

        {repositorioSeleccionado && (
          <section className="panel detalle">
            <h2>{repositorioSeleccionado.name}</h2>

            <p>
              {repositorioSeleccionado.description ||
                'Sin descripción disponible.'}
            </p>

            <div className="estadisticas">
              <div>
                <strong>{repositorioSeleccionado.stargazers_count}</strong>
                <span>Estrellas</span>
              </div>

              <div>
                <strong>{repositorioSeleccionado.forks_count}</strong>
                <span>Forks</span>
              </div>

              <div>
                <strong>
                  {formatearFecha(repositorioSeleccionado.updated_at)}
                </strong>
                <span>Última actualización</span>
              </div>
            </div>

            <a
              href={repositorioSeleccionado.html_url}
              target="_blank"
              rel="noreferrer"
            >
              Abrir repositorio en GitHub
            </a>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
