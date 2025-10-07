import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

function isValidYouTubeUrl(url: string): boolean {
  const patterns = [
    /^https?:\/\/(www\.)?youtube\.com\/watch\?v=[\w-]+/,
    /^https?:\/\/youtu\.be\/[\w-]+/,
    /^https?:\/\/m\.youtube\.com\/watch\?v=[\w-]+/,
  ];

  return patterns.some(pattern => pattern.test(url));
}

function normalizeYouTubeUrl(url: string): string {
  let videoId = '';
  
  if (url.includes('youtube.com/watch?v=')) {
    const urlParams = new URL(url).searchParams;
    videoId = urlParams.get('v') || '';
  } else if (url.includes('youtu.be/')) {
    videoId = url.split('youtu.be/')[1]?.split(/[?&]/)[0] || '';
  } else if (url.includes('m.youtube.com/watch?v=')) {
    const urlParams = new URL(url).searchParams;
    videoId = urlParams.get('v') || '';
  }
  
  if (!videoId) {
    throw new Error('Invalid YouTube URL');
  }
  
  return `https://www.youtube.com/watch?v=${videoId}`;
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user?.isSubscribed) {
      return NextResponse.json(
        { error: 'You need an active subscription to add videos' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { youtubeUrl } = body;

    if (!youtubeUrl) {
      return NextResponse.json(
        { error: 'YouTube URL is required' },
        { status: 400 }
      );
    }

    if (!isValidYouTubeUrl(youtubeUrl)) {
      return NextResponse.json(
        { error: 'Invalid YouTube URL format' },
        { status: 400 }
      );
    }

    const normalizedUrl = normalizeYouTubeUrl(youtubeUrl);

    const existingVideo = await prisma.video.findFirst({
      where: { 
        userId: session.user.id,
        youtubeUrl: normalizedUrl 
      },
    });

    if (existingVideo) {
      return NextResponse.json(
        { error: 'You have already added this video to your library' },
        { status: 400 }
      );
    }

    const video = await prisma.video.create({
      data: {
        youtubeUrl: normalizedUrl,
        userId: session.user.id,
      },
    });

    return NextResponse.json(
      { video, message: 'Video added successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('Add video error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json(
      { error: 'An error occurred while adding the video' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const videos = await prisma.video.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ videos });
  } catch (error) {
    console.error('Fetch videos error:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json(
      { error: 'An error occurred while fetching videos' },
      { status: 500 }
    );
  }
}

