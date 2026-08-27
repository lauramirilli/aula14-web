import React, {useState, useEffect} from 'react'

const DataFetcher = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function fetchData() {
            try {
                setLoading(true);
                setError(null);

                const response = await fetch('https://jsonplaceholder.typicode.com/posts/1');

                if(!response.ok) {
                    throw new Error(`Erro de rede: ${response.status} ${response.statusText}`)
                }

                const jsonData = await response.json();

                setData(jsonData);
            } catch(err) {
                console.error('Falha ao buscar dados', err);
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if(loading) {
        return (
            <div className=''>
                <div className=''>
                    Carregando Dados...
                </div>
            </div>
        )
    }

    if(error) {
        return (
            <div className=''>
                <div className=''>
                    Erro: {error}
                </div>
            </div>
        )
    }

    return (
        <div className=''>
            <h2 className=''>Dados da API</h2>
            <div className=''>
                {data ? (
                    <>
                        <h3 className=''>{data.title}</h3>
                        <p className=''>{data.body}</p>
                        <p className=''>Id do Post: {data.id}</p>
                        <p className=''>Id do Usuário: {data.userId}</p>
                    </>
                ) : (
                    <p className=''>Nenhum dado encontrado!</p>
                )}
            </div>
        </div>
  );
};

export default DataFetcher
