import { createKVUtil } from '../../../_lib/kv';

interface Env {
  "message-kv": KVNamespace;
}

export const onRequestGet: PagesFunction<Env> = async (context) => {
  try {
    const id = context.params.id as string;
    const kvBinding = context.env["message-kv"];
    if (!kvBinding) {
      throw new Error('KV binding not found; expected "message-kv"');
    }
    const kv = createKVUtil(kvBinding);

    const key = `message:${id}`;
    const exists = await kv.exists(key);

    if (!exists) {
      return Response.json(
        { success: false, error: 'Message not found' },
        { status: 404 }
      );
    }

    const result = await kv.getWithMetadata(key);

    return Response.json({
      success: true,
      data: {
        id,
        content: result.value,
        metadata: result.metadata,
      },
    });
  } catch (error) {
    console.error('Error getting message:', error);
    return Response.json(
      { success: false, error: 'Failed to get message' },
      { status: 500 }
    );
  }
};

export const onRequestPut: PagesFunction<Env> = async (context) => {
  try {
    const id = context.params.id as string;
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

    const key = `message:${id}`;
    const exists = await kv.exists(key);

    if (!exists) {
      return Response.json(
        { success: false, error: 'Message not found' },
        { status: 404 }
      );
    }

    const existingMetadata = await kv.getWithMetadata(key);
    const mergedMetadata = {
      ...(existingMetadata.metadata || {}),
      ...metadata,
      updatedAt: Date.now(),
    };

    // 默认 24 小时（86400 秒）过期
    const finalExpirationTtl = expirationTtl ?? 86400;
    await kv.set(key, content, {
      expiration,
      expirationTtl: finalExpirationTtl,
      metadata: mergedMetadata,
    });

    return Response.json({
      success: true,
      data: { id },
    });
  } catch (error) {
    console.error('Error updating message:', error);
    return Response.json(
      { success: false, error: 'Failed to update message' },
      { status: 500 }
    );
  }
};

export const onRequestDelete: PagesFunction<Env> = async (context) => {
  try {
    const id = context.params.id as string;
    const kvBinding = context.env["message-kv"];
    if (!kvBinding) {
      throw new Error('KV binding not found; expected "message-kv"');
    }
    const kv = createKVUtil(kvBinding);

    const key = `message:${id}`;
    const exists = await kv.exists(key);

    if (!exists) {
      return Response.json(
        { success: false, error: 'Message not found' },
        { status: 404 }
      );
    }

    await kv.delete(key);

    return Response.json({
      success: true,
      data: { id },
    });
  } catch (error) {
    console.error('Error deleting message:', error);
    return Response.json(
      { success: false, error: 'Failed to delete message' },
      { status: 500 }
    );
  }
};
