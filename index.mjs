import { BedrockRuntimeClient, ConverseCommand } from "@aws-sdk/client-bedrock-runtime";
import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";

const bedrock = new BedrockRuntimeClient({});
const sns = new SNSClient({});

export const handler = async (event) => {
  const alarm = JSON.stringify(event.detail ?? event, null, 2);
  let advice;
  try {
    const res = await bedrock.send(new ConverseCommand({
      modelId: process.env.MODEL_ID,
      messages: [{ role: "user", content: [{ text: `Explain this CloudWatch alarm, likely causes and what to check first: ${alarm}` }] }],
      inferenceConfig: { maxTokens: 500 },
    }));
    advice = res.output.message.content.map((c) => c.text ?? "").join("");
  } catch (err) {
    advice = `AI explanation unavailable: ${err.name}`;
  }

  await sns.send(new PublishCommand({
    TopicArn: process.env.TOPIC_ARN,
    Subject: "Shedrack-Bedrock alarm",
    Message: `${advice}\n\nAlarm details:\n${alarm}`,
  }));
  return { sent: true, advice };
};
