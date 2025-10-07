import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function DELETE() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden: Admin access required' },
        { status: 403 }
      );
    }

    const result = await prisma.user.deleteMany({
      where: {
        role: 'user',
      },
    });

    return NextResponse.json(
      {
        message: 'Successfully cleared all non-admin users',
        deletedCount: result.count,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Clear users error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json(
      { error: 'Failed to clear users' },
      { status: 500 }
    );
  }
}

