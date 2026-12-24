# Shedrack-Bedrock

An AWS alerting pipeline that emails you when a CloudWatch alarm fires, with an AI explanation from Amazon Bedrock. Built with Terraform.

> **Status:** The alarm-to-email path is tested. AI explanations are pending a Bedrock quota increase, so emails currently say the explanation is unavailable.

## Architecture

```mermaid
flowchart LR
  A[CloudWatch alarm] --> B[EventBridge] --> C[Lambda]
  C <--> D[Amazon Bedrock]
  C --> E[SNS] --> F[Email]
  C -.-> G[CloudWatch Logs]
```

## How it works

1. A CloudWatch alarm changes to `ALARM`.
2. An EventBridge rule invokes a Lambda function (Node.js 22).
3. Lambda asks Amazon Nova 2 Lite for likely causes and first checks.
4. SNS emails the answer with the alarm details. If Bedrock fails, the alert is still sent.

## Deploy

You need Terraform, the AWS CLI with credentials, and Bedrock quota in `us-east-1`.

```bash
terraform init
terraform apply   # asks for your email
```

Then click the confirmation link that SNS emails you.

## Test

```bash
aws cloudwatch set-alarm-state --region us-east-1 \
  --alarm-name Shedrack-Bedrock-test \
  --state-value ALARM --state-reason "Testing"
```

## Problems I hit

| Problem | Cause and fix |
|---|---|
| `AccessDeniedException` | The AWS account was still being verified |
| `ThrottlingException` | Model quota was 0; needs a quota increase |
| `EntityAlreadyExists` | Resources were missing from state; fixed with `terraform import` |

## Clean up

```bash
terraform destroy
```

## Author

Shedrack King Victor, Cloud Engineer, SHEDRACK devs
