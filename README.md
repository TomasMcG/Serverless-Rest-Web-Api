## Assignment - Cloud App Development.

__Name:__ Tomas McGrath
Number: 20103551

### Links.
__Demo:__ A link to your YouTube video demonstration.]

### Screenshots.

[A screenshot of the App Web API from the API Gateway management console, e.g.

![][api]

]

[A screenshot of your seeded table from DynamoDB, e.g.

![][db]
]

[[ A screenshot of your Route53 hosted zone (if relevant), e.g.

![][route53]
]

### Design features (if required).

[Briefly explain any design features of the CDK App in terms of custom L2 constructs, multi-stack, and lambda layers, excluding those provided in the lectures/labs.]
I just used the full stack app structure that was given for the design , that was multistack with one for cert and the other for the app.

###  Extra (If relevant).

[ State any other aspects of your solution that use CDK/serverless features not covered in the lectures.]
I used Amazon translate for get actor roles , so that if a language code gets included , then the bio would be translated to the given language.
I had to add an IAM policy was attached to the function to allow it to have permissions to use Amazon translate.

Also added an api key for authroisation , so an api key gets generated on deployment, it can be gotten from api gateway in aws console. You need to include the api key in the header when doing post in order to authorise it so that it workds.



[api]: ./images/api.png
[db]: ./images/db.png
[route53]: ./images/route53.png
