import { createKVUtil } from '../../_lib/kv';

interface Env {
  "message-kv": KVNamespace;
}

function generatePickupCode(): string {
  return crypto.randomUUID().substring(0, 4).toUpperCase();
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  try {
    const kvBinding = context.env["message-kv"];
    if (!kvBinding) {
      throw new Error('KV binding not found; expected "message-kv"');
    }
    const kv = createKVUtil(kvBinding);

    const url = new URL(context.request.url);
    const limit = parseInt(url.searchParams.get('limit') || '100');
    const cursor = url.searchParams.get('cursor') || undefined;
    const prefix = url.searchParams.get('prefix') || undefined;

    const result = await kv.list({ limit, cursor, prefix });

    return Response.json({
      success: true,
      data: result.keys.map(entry => ({
        id: entry.key,
        ...(typeof entry.value === 'string' ? { content: entry.value } : entry.value),
        metadata: entry.metadata,
        expiration: entry.expiration,
      })),
      cursor: result.cursor,
      list_complete: result.list_complete,
    });
  } catch (error) {
    console.error('Error listing messages:', error);
    return Response.json(
      { success: false, error: 'Failed to list messages' },
      { status: 500 }
    );
  }
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  try {
    const kvBinding = context.env["message-kv"];
    if (!kvBinding) {
      throw new Error('KV binding not found; expected "message-kv"');
    }
    const kv = createKVUtil(kvBinding);

    const body = await context.request.json() as { content?: string; metadata?: Record<string, unknown>; expiration?: number; expirationTtl?: number };
    const { content, metadata, expiration, expirationTtl } = body;

    if (!content) {
      return Response.json(
        { success: false, error: 'Missing required field: content' },
        { status: 400 }
      );
    }

    const id = generatePickupCode();
    const key = `message:${id}`;
    // 默认 24 小时（86400 秒）过期
    const finalExpirationTtl = expirationTtl ?? 86400;
    await kv.set(key, content, {
      expiration,
      expirationTtl: finalExpirationTtl,
      metadata: metadata ? { ...metadata, createdAt: Date.now() } : { createdAt: Date.now() },
    });

    return Response.json({
      success: true,
      data: { id, key },
    });
  } catch (error) {
    console.error('Error creating message:', error);
    return Response.json(
      { success: false, error: 'Failed to create message' },
      { status: 500 }
    );
  }
};
