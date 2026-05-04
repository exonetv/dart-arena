import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orgId: string; matchId: string }> }
) {
  return NextResponse.json({ message: "Isolating build issue" });
  /*
  const { matchId } = await params;
  ...
  */
}
