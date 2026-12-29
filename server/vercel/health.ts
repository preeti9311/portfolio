import { createJsonResponse, handleChatHealth } from '../chatHandler.ts';

export async function GET(): Promise<Response> {
  return createJsonResponse(handleChatHealth());
}
