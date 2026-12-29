import {
  API_SECURITY_HEADERS,
  createJsonResponse,
  extractClientKey,
  handleChatPost,
  readJsonBodyWithLimit,
} from '../chatHandler.ts';

export async function POST(request: Request): Promise<Response> {
  const parsed = await readJsonBodyWithLimit(request);
  if (!parsed.ok) {
    return createJsonResponse({
      status: parsed.status,
      headers: { ...API_SECURITY_HEADERS },
      body: { error: parsed.error, code: parsed.code },
    });
  }

  const clientKey = extractClientKey(
    request.headers.get('x-real-ip') ? undefined : request.headers.get('x-forwarded-for'),
    request.headers.get('x-real-ip')
  );

  const result = await handleChatPost(parsed.data, clientKey);
  return createJsonResponse(result);
}
