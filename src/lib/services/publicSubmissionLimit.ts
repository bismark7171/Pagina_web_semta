import { headers } from "next/headers";
import { allowRequest } from "./requestLimit";
export function allowPublicSubmission(scope: string): boolean {
  const address = headers().get("x-forwarded-for")?.split(",")[0].trim() || "anonymous";
  return allowRequest(`${scope}:${address}`, 5, 60000);
}
