// src/components/PostsFavoritos.jsx
//
// Projeto de prática — junta as 4 aulas:
// - Aula 11 (Storage/JSON): favoritos salvos no localStorage
// - Aula 12 (Promises): fetch() retorna uma Promise por baixo dos panos
// - Aula 13 (React): componente, useState, useEffect
// - Aula 14 (Fetch/async-await): busca de dados na API JSONPlaceholder
//
// Pra usar: cole este arquivo em src/components/ do seu projeto "aula-fetch"
// (o mesmo projeto Vite + Tailwind que você já montou na Aula 14) e troque
// o <DataFetcher /> por <PostsFavoritos /> no seu App.jsx.

import React, { useState, useEffect } from 'react';

const CHAVE_STORAGE = 'posts-favoritos';
const CHAVE_SESSION_STORAGE = 'contador-cliques';

function PostsFavoritos() {
  // --- Estados da busca de dados (igual ao DataFetcher da Aula 14) ---
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- Estado dos favoritos ---
  // Começa lendo o que já estava salvo no localStorage (Aula 11).
  // Se nunca salvamos nada antes, getItem devolve null, então usamos [] como padrão.
  const [favoritos, setFavoritos] = useState(() => {
    const salvos = localStorage.getItem(CHAVE_STORAGE);
    return salvos ? JSON.parse(salvos) : [];
  });

  const [mostrarFavoritos, setMostrarFavoritos] = useState(false);

  const [clicaEstrela, setClicaEstrela] = useState(() => {
    const salvos = sessionStorage.getItem(CHAVE_SESSION_STORAGE);
    return salvos ? JSON.parse(salvos) : 0;
  });

  const [idBusca, setIdBusca] = useState('');
  const [postBuscado, setPostBuscado] = useState({});

  // --- Busca os posts na API quando o componente é montado ---
  // Isso é o mesmo padrão do DataFetcher: async/await dentro de useEffect,
  // com try/catch/finally para tratar loading e erro.
  useEffect(() => {
    async function buscarPosts() {
      try {
        setLoading(true);
        setError(null);

        // fetch() retorna uma Promise (Aula 12) que resolvemos com await (Aula 14).
        // Pedimos só os 10 primeiros posts pra não poluir a tela.
        const resposta = await fetch('https://jsonplaceholder.typicode.com/posts?_limit=10');

        if (!resposta.ok) {
          throw new Error(`Erro de rede: ${resposta.status} ${resposta.statusText}`);
        }

        const dados = await resposta.json();
        setPosts(dados);

      } catch (err) {
        console.error('Falha ao buscar posts:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    buscarPosts();
  }, []); // array vazio = roda só uma vez, ao montar o componente

  // --- Alterna um post entre favorito / não-favorito e salva no localStorage ---
  function alternarFavorito(postId) {
    setFavoritos((favoritosAtuais) => {
      const jaEFavorito = favoritosAtuais.includes(postId);

      const novosFavoritos = jaEFavorito
        ? favoritosAtuais.filter((id) => id !== postId) // remove
        : [...favoritosAtuais, postId];                  // adiciona

      // Toda vez que a lista de favoritos muda, persistimos no localStorage.
      // Sempre como JSON, porque o Storage só guarda strings (Aula 11).
      localStorage.setItem(CHAVE_STORAGE, JSON.stringify(novosFavoritos));

      return novosFavoritos;
    });
  }

  const postsFavoritados = posts.filter((post) => favoritos.includes(post.id));
  const postsParaMostrar = mostrarFavoritos ? postsFavoritados : posts;

  function limparBusca() {
    setPostBuscado({});
    setIdBusca('');
  }

  function handleClick(post) {
    alternarFavorito(post.id)
    const novoValor = clicaEstrela + 1;
    setClicaEstrela(novoValor);
    sessionStorage.setItem(CHAVE_SESSION_STORAGE, novoValor);
  }

  async function buscarPorId() {
    try {
      setLoading(true);
      setError(null);
      const resposta = await fetch(`https://jsonplaceholder.typicode.com/posts/${idBusca}`);
      if (!resposta.ok) {
        throw new Error(`Erro de rede: ${resposta.status}`);
      }
      const dados = await resposta.json();
      setPostBuscado(dados);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // --- Renderização condicional (mesmo padrão do DataFetcher) ---

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-100">
        <div className="text-xl font-semibold text-gray-700 p-4 rounded-lg shadow-md bg-white">
          Carregando posts...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen bg-red-100">
        <div className="text-xl font-bold text-red-700 p-4 rounded-lg shadow-md bg-white border border-red-400">
          Erro: {error}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center p-8 bg-blue-50 min-h-screen">
      <h2 className="text-3xl font-bold text-blue-800 mb-2">Posts</h2>
      <p className="text-sm text-gray-600 mb-6">
        {favoritos.length} favorito(s) salvo(s) no localStorage
      </p>

      <button
        onClick={() => setMostrarFavoritos(!mostrarFavoritos)}
        className="mb-6 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md transition-colors"
      >
        {mostrarFavoritos ? 'Mostrar todos' : 'Mostrar só favoritos'}
      </button>

      <div className="flex gap-2 mb-6">
        <input
          className="border border-gray-300 rounded-lg px-3 py-2"
          value={idBusca}
          onChange={(e) => setIdBusca(e.target.value)}
          placeholder="Digite um ID"
        />
        <button
          onClick={() => buscarPorId()}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg"
        >
          Buscar
        </button>
        {postBuscado.title && (
          <button
            onClick={limparBusca}
            className="px-4 py-2 bg-gray-400 text-white rounded-lg"
          >
            Voltar
          </button>
        )}
      </div>

      {postBuscado.title ? (
        <div className="bg-white p-4 rounded-lg shadow-md max-w-lg w-full">
          <h3 className="font-semibold">{postBuscado.title}</h3>
          <p className="text-sm text-gray-600">{postBuscado.body}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4 max-w-lg w-full">
          {postsParaMostrar.map((post) => {
            const ehFavorito = favoritos.includes(post.id);

            return (
              <div
                key={post.id}
                className="bg-white p-4 rounded-lg shadow-md flex justify-between items-start gap-4"
              >
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">{post.title}</h3>
                  <p className="text-sm text-gray-600 mt-1">{post.body}</p>
                </div>

                <button
                  onClick={() => handleClick(post)}
                  className={`shrink-0 text-2xl ${ehFavorito ? 'text-yellow-500' : 'text-gray-300'}`}
                  title={ehFavorito ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                >
                  ★
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default PostsFavoritos;
