const config = await fetch("./config.json").then((response) => response.json());

const APIConfig = {
  API: {
    endpoints: [
      {
        name: "appApi",
        endpoint: config.apiUrl,
      },
      {
        name: "otherApi",
        endpoint: "n/a",
      },
    ],
  },
}; 

export const getBackendEndpoint = () => {
  return fetch(`${APIConfig.API.endpoints[0].endpoint}demo`)
    .then((res) => res.json())
    .then((json) => {
      return json ;
    })
    .catch( ()  => {
      return false

    } )
};

export const getMovieRoles = (movieId: number, actorId?: number) => {
  const url = actorId 
    ? `${APIConfig.API.endpoints[0].endpoint}movies/${movieId}/role?actor=${actorId}`
    : `${APIConfig.API.endpoints[0].endpoint}movies/${movieId}/role`;
    
  return fetch(url)
    .then((res) => res.json())
    .then((json) => {
      return json;
    })
    .catch(() => {
      return false;
    });
};

export const getActor = (actorId: number, movieId?: number, language?: string) => {
  let url = `${APIConfig.API.endpoints[0].endpoint}actors/${actorId}`;
  
  if (movieId && language) {
    url += `?movieId=${movieId}&language=${language}`;
  } else if (movieId) {
    url += `?movieId=${movieId}`;
  } else if (language) {
    url += `?language=${language}`;
  }

  return fetch(url)
    .then((res) => res.json())
    .catch(() => false);
};


export const addMovieRole = (role: object, apiKey: string) => {
  return fetch(`${APIConfig.API.endpoints[0].endpoint}movies/role`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
    },
    body: JSON.stringify(role),
  })
    .then((res) => res.json())
    .catch(() => false);
};

