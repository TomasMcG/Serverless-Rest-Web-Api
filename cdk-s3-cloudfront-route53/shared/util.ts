import { marshall } from "@aws-sdk/util-dynamodb";
import { Movie, Actor, Role } from "./types";

type Entity = (Movie | Actor | Role) & { PK: string; SK: string };  // NEW
export const generateItem = (entity: Entity) => {
  return {
    PutRequest: {
      Item: marshall(entity),
 },
 };
};

export const generateBatch = (data: Entity[]) => {
  return data.map((e) => {
    return generateItem(e);
 });
};
