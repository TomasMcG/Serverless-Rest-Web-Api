import { APIGatewayProxyHandlerV2 } from "aws-lambda";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { TranslateClient, TranslateTextCommand } from "@aws-sdk/client-translate";
import {
  DynamoDBDocumentClient,
  GetCommand,
} from "@aws-sdk/lib-dynamodb";
import { Actor, Role } from "../shared/types";

const ddbDocClient = createDDbDocClient();
const translateClient = new TranslateClient({ region: process.env.REGION }); 

export const handler: APIGatewayProxyHandlerV2 = async (event, context) => {
  try {
    console.log("[EVENT]", JSON.stringify(event));

    const pathParameters = event?.pathParameters;
    const actorId = pathParameters?.actorId ? parseInt(pathParameters.actorId) : undefined;
     const queryParams = event?.queryStringParameters;

    if (!actorId) {
      return {
        statusCode: 404,
          headers: {
  "content-type": "application/json",
  "Access-Control-Allow-Origin": "*",
},
        body: JSON.stringify({ Message: "Missing actor Id" }),
      };
    }

    const commandOutput = await ddbDocClient.send(
      new GetCommand({
        TableName: process.env.TABLE_NAME,
        Key: {
          PK: `a#${actorId}`,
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
        body: JSON.stringify({ Message: "Invalid actor Id" }),
      };
    }

    const body:{ data: Actor; role?: Role } = {
  data: commandOutput.Item as Actor,
};


  if (queryParams?.movieId) {
      const movieId = parseInt(queryParams.movieId);

      const movieRoleOutput = await ddbDocClient.send(
        new GetCommand({
          TableName: process.env.TABLE_NAME,
          Key: {
            PK: `m#${movieId}`,
            SK: `a#${actorId}`,
          },
        })
      );

      if (movieRoleOutput.Item) {
        body.role = movieRoleOutput.Item as Role;
      }
    }



   
    if (queryParams?.language) {
      const languageCode = queryParams.language;

      const bioTranslation = await translateClient.send(
        new TranslateTextCommand({
          Text: body.data.bio,
          SourceLanguageCode: "en",
          TargetLanguageCode: languageCode,
        })
      );
      body.data.bio = bioTranslation.TranslatedText!;


        if (body.role) {
        const roleTranslation = await translateClient.send(
          new TranslateTextCommand({
            Text: body.role.roleDescription,
            SourceLanguageCode: "en",
            TargetLanguageCode: languageCode,
          })
        );
        body.role.roleDescription = roleTranslation.TranslatedText!;
      }
    }


    return {
      statusCode: 200,
      headers: {
  "content-type": "application/json",
  "Access-Control-Allow-Origin": "*",
},
      body: JSON.stringify(body),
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

function createDDbDocClient() {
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