import { APIGatewayProxyHandlerV2 } from "aws-lambda";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  QueryCommand,
  QueryCommandInput,
  GetCommand,
} from "@aws-sdk/lib-dynamodb";
import { Role } from "../shared/types";

const ddbDocClient = createDocumentClient();

export const handler: APIGatewayProxyHandlerV2 = async (event, context) => {
  try {
    console.log("Event: ", JSON.stringify(event));

    const pathParameters = event?.pathParameters;
    const queryParams = event?.queryStringParameters;

    const movieId = pathParameters?.movieId ? parseInt(pathParameters.movieId) : undefined;

     if (!movieId) {
      return {
        statusCode: 404,
        headers: {
  "content-type": "application/json",
  "Access-Control-Allow-Origin": "*",
},
        body: JSON.stringify({ Message: "Missing movie Id" }),
      };
    }

  


    
    let commandInput: QueryCommandInput = {
      TableName: process.env.TABLE_NAME,
      KeyConditionExpression: "PK = :pk and begins_with(SK, :sk)",
      ExpressionAttributeValues: {
        ":pk": `m#${movieId}`,  
        ":sk": "a#",
      },
    };




    
    if (queryParams?.actor) {
      const actorId = parseInt(queryParams.actor);
      const commandOutput = await ddbDocClient.send(
        new GetCommand({
          TableName: process.env.TABLE_NAME,
          Key: {
            PK: `m#${movieId}`,
            SK: `a#${actorId}`,
          },
        })
      );

      if (!commandOutput.Item) {
        return {
          statusCode: 404,
          headers: {
  "content-type": "application/json",
  "Access-Control-Allow-Origin": "*",
},
          body: JSON.stringify({ Message: "No role found for that actor in this movie" }),
        };
      }

      return {
        statusCode: 200,
         headers: {
  "content-type": "application/json",
  "Access-Control-Allow-Origin": "*",
},
        body: JSON.stringify({ data: commandOutput.Item }),
      };
    }



    const commandOutput = await ddbDocClient.send(new QueryCommand(commandInput));
     let response = {
  roles: commandOutput.Items as Role[],
};

    return {
      statusCode: 200,
       headers: {
  "content-type": "application/json",
  "Access-Control-Allow-Origin": "*",
},
      body: JSON.stringify(response),
    };
  } catch (error: any) {
    console.log(JSON.stringify(error));
    return {
      statusCode: 500,
       headers: {
  "content-type": "application/json",
  "Access-Control-Allow-Origin": "*",
},
      body: JSON.stringify({ error }),
    };
  }
};

function createDocumentClient() {
  const ddbClient = new DynamoDBClient({ region: process.env.REGION });
  const marshallOptions = {
    convertEmptyValues: true,
    removeUndefinedValues: true,
    convertClassInstanceToMap: true,
  };
  const unmarshallOptions = {
    wrapNumbers: false,
  };
  const translateConfig = { marshallOptions, unmarshallOptions };
  return DynamoDBDocumentClient.from(ddbClient, translateConfig);
}