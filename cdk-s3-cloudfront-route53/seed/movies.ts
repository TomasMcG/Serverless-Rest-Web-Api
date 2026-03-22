import { Movie, Actor, Role } from "../shared/types";
type PartitionKeys ={
  PK: string;
  SK: string;
}

export const movies: (Movie&PartitionKeys)[]= [
  {
    PK: "m#1234",
    SK: "m#1234",
    movieId: 1234,
    title: "The Shawshank Redemption",
    release_date: "1994-09-23",
    overview: "A banker convicted of uxoricide forms a friendship over a quarter century with a hardened convict.",
  },
];

export const actors: (Actor&PartitionKeys)[] = [
  {
    PK: "a#4321",
    SK: "a#4321",
    actorId: 4321,
    name: "Morgan Freeman",
    dob: "1937-06-01",
    bio: "An American actor, producer, and narrator. In a career spanning six decades,he has received numerous accolades, including an Academy Award and a Golden Globe Award,.",
  },
  {
  PK: "a#1111",
  SK: "a#1111",
  actorId: 1111,
  name: "Tim Robbins",
  dob: "1958-10-16",
  bio: "A famous American actor, director, and screenwriter.",
}
];


export const movieRoles: (Role&PartitionKeys)[] = [
  {
    PK: "m#1234",
    SK: "a#4321",
    movieId: 1234,
    actorId: 4321,
    roleName: 'Ellis Boyd "Red" Redding',
    roleDescription:
      "Serves as the film's narrator and emotional anchor. A seasoned inmate serving a life sentence.",
  },
  {
  PK: "m#1234",
  SK: "a#1111",
  movieId: 1234,
  actorId: 1111,
  roleName: "Andy Dufresne",
  roleDescription: "A successful banker who is sentenced to prison"
}
];