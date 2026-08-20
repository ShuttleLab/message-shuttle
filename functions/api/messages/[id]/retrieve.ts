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
    const result = await kv.getAndDelete(key);

    if (result.value === null) {
      return Response.json(
        { success: false, error: 'Message not found' },
        { status: 404 }
      );
    }

    return Response.json({
      success: true,
      data: {
        id,
        content: result.value,
        metadata: result.metadata,
      },
    });
  } catch (error) {
    console.error('Error retrieving message:', error);
    return Response.json(
      { success: false, error: 'Failed to retrieve message' },
      { status: 500 }
    );
  }
};
