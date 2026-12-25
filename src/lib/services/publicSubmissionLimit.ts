import { headers } from "next/headers";
import { allowRequest } from "./requestLimit";
export async function allowPublicSubmission(scope: string): Promise<boolean> {
  const address = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "anonymous";
  return allowRequest(`${scope}:${address}`, 5, 60000);
}
