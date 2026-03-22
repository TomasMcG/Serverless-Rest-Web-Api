import { Duration, RemovalPolicy } from "aws-cdk-lib";
import { Architecture, Runtime } from "aws-cdk-lib/aws-lambda";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import { Construct } from "constructs";
import * as apig from "aws-cdk-lib/aws-apigateway";
import { generateBatch } from "../../shared/util";
import { movies,  actors, movieRoles  } from "../../seed/movies";
import * as dynamodb from "aws-cdk-lib/aws-dynamodb";
import * as cdk from "aws-cdk-lib";
import * as lambdanode from "aws-cdk-lib/aws-lambda-nodejs";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as custom from "aws-cdk-lib/custom-resources";
import * as iam from "aws-cdk-lib/aws-iam";

export class AppAPI extends Construct {
  public readonly apiUrl: string;

  constructor(scope: Construct, id: string) {
    super(scope, id);

    //Tables
     const movieAllTable = new dynamodb.Table(this, "movieAllTable", {
          billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
          partitionKey: { name: "PK", type: dynamodb.AttributeType.STRING },
          sortKey: { name: "SK", type: dynamodb.AttributeType.STRING },
          removalPolicy: cdk.RemovalPolicy.DESTROY,
          tableName: "MovieAllTable",
        });


    // Lambdas
    const demoFn = new NodejsFunction(this, "RESTEndpointFn", {
      architecture: Architecture.ARM_64,
      runtime: Runtime.NODEJS_22_X,
      entry: `${__dirname}/../../lambdas/demo.ts`,
      timeout: Duration.seconds(10),
      memorySize: 128,
    });

    const getMovieRolesFn = new lambdanode.NodejsFunction(this, "GetMovieRolesFn", {
      architecture: lambda.Architecture.ARM_64,
      runtime: lambda.Runtime.NODEJS_22_X,
      entry: `${__dirname}/../../lambdas/getMovieRoles.ts`,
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
      entry: `${__dirname}/../../lambdas/getActorById.ts`,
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
          entry: `${__dirname}/../../lambdas/addMovieRole.ts`,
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


        //Permissions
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
      endpointTypes: [apig.EndpointType.REGIONAL],
      deployOptions: {
        stageName: "dev",
      },
      // 👇 enable CORS
      defaultCorsPreflightOptions: {
        allowHeaders: ["Content-Type", "X-Amz-Date", "x-api-key"],
        allowMethods: ["OPTIONS", "GET", "POST", "PUT", "PATCH", "DELETE"],
        allowCredentials: true,
        allowOrigins: [ "*" ],
      },
    });

    const todoEndpoint = api.root.addResource("demo")
    todoEndpoint.addMethod(
      "GET",
      new apig.LambdaIntegration(demoFn, { proxy: true }) // AWSIntegration
    );


    const moviesEndpoint = api.root.addResource("movies");
    const specificMovieEndpoint = moviesEndpoint.addResource("{movieId}");
        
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

    this.apiUrl = api.url;
  }
}
