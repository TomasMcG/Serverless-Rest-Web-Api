import { APIGatewayProxyHandlerV2 } from "aws-lambda";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, PutCommand } from "@aws-sdk/lib-dynamodb";
import Ajv from "ajv";
import schema from "../shared/types.schema.json";
import { Role } from "../shared/types";

const ajv = new Ajv();
const isValidRolePayload = ajv.compile<Role>(schema.definitions["Role"] || {});

const ddbDocClient = createDDbDocClient();

export const handler: APIGatewayProxyHandlerV2 = async (event, context) => {
  try {
    console.log("[EVENT]", JSON.stringify(event));

    const body = event.body ? JSON.parse(event.body) : undefined;

    if (!body) {
      return {
        statusCode: 500,
         headers: {
  "content-type": "application/json",
  "Access-Control-Allow-Origin": "*",
},
        body: JSON.stringify({ message: "Missing request body" }),
      };
    }

    if (!isValidRolePayload(body)) {
      return {
        statusCode: 500,
         headers: {
  "content-type": "application/json",
  "Access-Control-Allow-Origin": "*",
},
        body: JSON.stringify({
          message: "Incorrect type. Must match the Role schema",
          schema: schema.definitions["Role"],
        }),
      };
    }

   const commandOutput = await ddbDocClient.send(
      new PutCommand({
        TableName: process.env.TABLE_NAME,
        Item: {
          PK: `m#${body.movieId}`,
          SK: `a#${body.actorId}`,
          ...body,
        },
      })
    );

    return {
      statusCode: 201,
       headers: {
  "content-type": "application/json",
  "Access-Control-Allow-Origin": "*",
},
      body: JSON.stringify({ message: "Role added" }),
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