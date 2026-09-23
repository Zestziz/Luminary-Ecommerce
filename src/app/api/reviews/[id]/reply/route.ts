import { NextResponse } from 'next/server';
import { updateAdminReply } from '@/app/actions/reviews';

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  try {
    const body = await req.json();
    const { reply } = body;

    if (typeof reply !== 'string') {
      return NextResponse.json({ error: 'Reply must be a string' }, { status: 400 });
    }

    const result = await updateAdminReply(id, reply);

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 403 });
    }

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
