import * as cdk from "aws-cdk-lib";
import * as lambdanode from "aws-cdk-lib/aws-lambda-nodejs";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import * as custom from "aws-cdk-lib/custom-resources";
import { Construct } from "constructs";
// import * as sqs from 'aws-cdk-lib/aws-sqs';
import { generateBatch } from "../shared/util";
import { movies,  actors, movieRoles  } from "../seed/movies";

import * as apig from "aws-cdk-lib/aws-apigateway";
import * as iam from "aws-cdk-lib/aws-iam";


export class RestAPIStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Tables 
   

       const movieAllTable = new dynamodb.Table(this, "movieAllTable", {
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      partitionKey: { name: "PK", type: dynamodb.AttributeType.STRING },
      sortKey: { name: "SK", type: dynamodb.AttributeType.STRING },
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      tableName: "MovieAllTable",
    });


    
    // Functions 
    const getMovieByIdFn = new lambdanode.NodejsFunction(
      this,
      "GetMovieByIdFn",
      {
        architecture: lambda.Architecture.ARM_64,
        runtime: lambda.Runtime.NODEJS_18_X,
        entry: `${__dirname}/../lambdas/getMovieById.ts`,
        timeout: cdk.Duration.seconds(10),
        memorySize: 128,
        environment: {
          TABLE_NAME: movieAllTable.tableName,
          CAST_TABLE_NAME: movieAllTable.tableName,
          REGION: 'eu-west-1',
        },
      }
      );
      
      const getAllMoviesFn = new lambdanode.NodejsFunction(
        this,
        "GetAllMoviesFn",
        {
          architecture: lambda.Architecture.ARM_64,
          runtime: lambda.Runtime.NODEJS_18_X,
          entry: `${__dirname}/../lambdas/getAllMovies.ts`,
          timeout: cdk.Duration.seconds(10),
          memorySize: 128,
          environment: {
            TABLE_NAME: movieAllTable.tableName,
            REGION: 'eu-west-1',
          },
        }
        );


           const newMovieFn = new lambdanode.NodejsFunction(this, "AddMovieFn", {
      architecture: lambda.Architecture.ARM_64,
      runtime: lambda.Runtime.NODEJS_22_X,
      entry: `${__dirname}/../lambdas/addMovie.ts`,
      timeout: cdk.Duration.seconds(10),
      memorySize: 128,
      environment: {
        TABLE_NAME: movieAllTable.tableName,
        REGION: "eu-west-1",
      },
    });

    const deleteMovieFn = new lambdanode.NodejsFunction(
  this,
  "DeleteMovieFn",
  {
    architecture: lambda.Architecture.ARM_64,
    runtime: lambda.Runtime.NODEJS_18_X,
    entry: `${__dirname}/../lambdas/deleteMovie.ts`,
    timeout: cdk.Duration.seconds(10),
    memorySize: 128,
    environment: {
      TABLE_NAME: movieAllTable.tableName,
      REGION: "eu-west-1",
    },
  }
);


    const getMovieCastMembersFn = new lambdanode.NodejsFunction(
      this,
      "GetCastMemberFn",
      {
        architecture: lambda.Architecture.ARM_64,
        runtime: lambda.Runtime.NODEJS_22_X,
        entry: `${__dirname}/../lambdas/getMovieCastMember.ts`,
        timeout: cdk.Duration.seconds(10),
        memorySize: 128,
        environment: {
          TABLE_NAME: movieAllTable.tableName,
          REGION: "eu-west-1",
        },
    }
 );

 const getMovieRolesFn = new lambdanode.NodejsFunction(this, "GetMovieRolesFn", {
  architecture: lambda.Architecture.ARM_64,
  runtime: lambda.Runtime.NODEJS_22_X,
  entry: `${__dirname}/../lambdas/getMovieRoles.ts`,
  timeout: cdk.Duration.seconds(10),
  memorySize: 128,
  environment: {
    TABLE_NAME: movieAllTable.tableName,
    REGION: "eu-west-1",
  },
});

const getActorByIdFn = new lambdanode.NodejsFunction(this, "GetActorByIdFn", {
  architecture: lambda.Architecture.ARM_64,
  runtime: lambda.Runtime.NODEJS_22_X,
  entry: `${__dirname}/../lambdas/getActorById.ts`,
  timeout: cdk.Duration.seconds(10),
  memorySize: 128,
  environment: {
    TABLE_NAME: movieAllTable.tableName,
    REGION: "eu-west-1",
  },
});

   const addMovieRoleFn = new lambdanode.NodejsFunction(this, "AddMovieRoleFn", {
      architecture: lambda.Architecture.ARM_64,
      runtime: lambda.Runtime.NODEJS_22_X,
      entry: `${__dirname}/../lambdas/addMovieRole.ts`,
      timeout: cdk.Duration.seconds(10),
      memorySize: 128,
      environment: {
        TABLE_NAME: movieAllTable.tableName,
        REGION: "eu-west-1",
      },
    });

         new custom.AwsCustomResource(this, "moviesddbInitData", {
      onCreate: {
        service: "DynamoDB",
        action: "batchWriteItem",
        parameters: {
          RequestItems: {
            //[moviesTable.tableName]: generateBatch(movies),
            //[movieCastsTable.tableName]: generateBatch(movieCasts),  // Added
            [movieAllTable.tableName]: generateBatch([
              ...movies,
              ...actors,
              ...movieRoles,
            ]),
          },
        },
        physicalResourceId: custom.PhysicalResourceId.of("moviesddbInitData"),
      },
      policy: custom.AwsCustomResourcePolicy.fromSdkCalls({
        resources: [movieAllTable.tableArn],  
      }),
    });

        


        // Permissions 
    movieAllTable.grantReadData(getMovieByIdFn)
    movieAllTable.grantReadData(getAllMoviesFn)
    movieAllTable.grantReadWriteData(newMovieFn)
    movieAllTable.grantWriteData(deleteMovieFn);
    movieAllTable.grantReadData(getMovieCastMembersFn);
    movieAllTable.grantReadData(getMovieByIdFn);
    movieAllTable.grantReadData(getMovieRolesFn);
    movieAllTable.grantReadData(getActorByIdFn);
    movieAllTable.grantReadWriteData(addMovieRoleFn);

    getActorByIdFn.addToRolePolicy(
  new iam.PolicyStatement({
    actions: ["translate:TranslateText"],
    resources: ["*"],
  })
);


        // REST API 
    const api = new apig.RestApi(this, "RestAPI", {
      description: "Movie, actors and roles api",
      deployOptions: {
        stageName: "dev",
      },
      defaultCorsPreflightOptions: {
        allowHeaders: ["Content-Type", "X-Amz-Date"],
        allowMethods: ["OPTIONS", "GET", "POST", "PUT", "PATCH", "DELETE"],
        allowCredentials: true,
        allowOrigins: ["*"],
      },
    });

    // Movies endpoint
    const moviesEndpoint = api.root.addResource("movies");
    moviesEndpoint.addMethod(
      "GET",
      new apig.LambdaIntegration(getAllMoviesFn, { proxy: true })
    );
     moviesEndpoint.addMethod(
      "POST",
      new apig.LambdaIntegration(newMovieFn, { proxy: true })
    );
    // Detail movie endpoint
    const specificMovieEndpoint = moviesEndpoint.addResource("{movieId}");
    specificMovieEndpoint.addMethod(
      "GET",
      new apig.LambdaIntegration(getMovieByIdFn, { proxy: true })
    );
    specificMovieEndpoint.addMethod("DELETE",new apig.LambdaIntegration(deleteMovieFn, { proxy: true }));
     const movieCastEndpoint = moviesEndpoint.addResource("cast");

movieCastEndpoint.addMethod(
    "GET",
    new apig.LambdaIntegration(getMovieCastMembersFn, { proxy: true })
);

const movieRoleEndpoint = specificMovieEndpoint.addResource("role");
movieRoleEndpoint.addMethod(
  "GET",
  new apig.LambdaIntegration(getMovieRolesFn, { proxy: true })
);


const actorsEndpoint = api.root.addResource("actors");
const specificActorEndpoint = actorsEndpoint.addResource("{actorId}");
specificActorEndpoint.addMethod(
  "GET",
  new apig.LambdaIntegration(getActorByIdFn, { proxy: true })
);

const apiKey = api.addApiKey("MovieApiKey");
const plan = api.addUsagePlan("MovieUsagePlan", { name: "MoviePlan" });
plan.addApiKey(apiKey);
plan.addApiStage({ stage: api.deploymentStage })

const movieRolePostEndpoint = moviesEndpoint.addResource("role");
movieRolePostEndpoint.addMethod(
  "POST",
  new apig.LambdaIntegration(addMovieRoleFn, { proxy: true }),{apiKeyRequired: true}
);
   
        
      }
    }
    