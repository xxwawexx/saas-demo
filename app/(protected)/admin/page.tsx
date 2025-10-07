import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import AdminClient from './_components/AdminClient';

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect('/signin');
  }

  if (session.user.role !== 'admin') {
    redirect('/dashboard');
  }

  const users = await prisma.user.findMany({
    include: {
      _count: {
        select: { videos: true },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return <AdminClient users={users} />;
}

