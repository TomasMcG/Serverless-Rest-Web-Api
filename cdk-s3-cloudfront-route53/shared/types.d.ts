
export type Movie =   {
  movieId: number,
  title: string,
  release_date: string,
  overview: string
}


  // Used to validate the query string of HTTP Get requests
  export type MovieCastQueryParams = {
    movieId: string;
    actorName?: string;
    roleName?: string
 }

 export type Actor = {
  actorId: number;
  name: string;
  dob: string;
  bio: string;
};

export type Role = {
  movieId: number;
  actorId: number;
  roleName: string;
  roleDescription: string;
};