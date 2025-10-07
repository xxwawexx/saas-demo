'use client';

import { useState, useEffect } from 'react';
import { signOut } from 'next-auth/react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

type Video = {
  id: string;
  youtubeUrl: string;
  title: string | null;
  createdAt: Date;
};

type User = {
  id: string;
  email: string;
  role: string;
  isSubscribed: boolean;
  videos: Video[];
};

export default function DashboardClient({ user }: { user: User }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const [notificationType, setNotificationType] = useState<'success' | 'error'>('success');

  useEffect(() => {
    if (searchParams.get('success')) {
      setNotificationMessage('✅ Subscription activated successfully!');
      setNotificationType('success');
      setShowNotification(true);
      router.replace('/dashboard');
      setTimeout(() => setShowNotification(false), 5000);
    } else if (searchParams.get('canceled')) {
      setNotificationMessage('Subscription was canceled');
      setNotificationType('error');
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 5000);
    }
  }, [searchParams, router]);

  const handleSubscribe = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
      });

      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        setNotificationMessage(data.error || 'Failed to create checkout session');
        setNotificationType('error');
        setShowNotification(true);
        setTimeout(() => setShowNotification(false), 5000);
      }
    } catch {
      setNotificationMessage('An error occurred. Please try again.');
      setNotificationType('error');
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 5000);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Notification */}
      {showNotification && (
        <div className="fixed top-4 right-4 z-50 animate-slide-in">
          <div className={`${notificationType === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'} border px-6 py-4 rounded-lg shadow-lg`}>
            {notificationMessage}
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="border-b bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-8">
              <Link href="/dashboard">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  VideoLib
                </h1>
              </Link>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 font-medium">{user.email}</span>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-red-500 to-red-600 rounded-lg hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-md hover:shadow-lg transform hover:scale-105"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Subscription Status */}
        <div className="mb-8">
          {user.isSubscribed ? (
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Active Subscription</h2>
                  <p className="text-gray-600 mt-1">You have full access to all features</p>
                </div>
                <div className="bg-green-500 text-white px-4 py-2 rounded-lg font-semibold">
                  ✓ Active
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-xl p-8">
              <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Unlock Full Access</h2>
                <p className="text-gray-600 mb-6">
                  Subscribe to add and manage your video library
                </p>
                <button
                  onClick={handleSubscribe}
                  disabled={isLoading}
                  className="px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-xl shadow-indigo-500/30 hover:shadow-2xl hover:shadow-indigo-500/50 transform hover:scale-105 hover:-translate-y-0.5"
                >
                  {isLoading ? 'Loading...' : 'Subscribe Now'}
                </button>
                <p className="text-xs text-gray-500 mt-4">
                  Test Mode: Use card 4242 4242 4242 4242
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Content based on subscription status */}
        {user.isSubscribed ? (
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Your Video Library</h3>
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
              <div className="space-y-6">
                {user.videos.length === 0 ? (
                  <div className="text-center py-12">
                    <svg
                      className="mx-auto h-12 w-12 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                      />
                    </svg>
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No videos yet</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Get started by adding your first YouTube video
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {user.videos.map((video) => (
                      <div key={video.id} className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
                        <div className="aspect-video">
                          <iframe
                            src={video.youtubeUrl.replace('watch?v=', 'embed/')}
                            title={video.title || 'Video'}
                            className="w-full h-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                        <div className="p-4">
                          <p className="text-sm text-gray-500">
                            Added {new Date(video.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <div className="pt-6 border-t">
                  <Link
                    href="/dashboard/add-video"
                    className="inline-flex items-center px-6 py-3 border border-transparent text-base font-semibold rounded-xl shadow-lg text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add Video
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-12 text-center">
            <svg
              className="mx-auto h-16 w-16 text-gray-400 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Subscribe to Access Your Video Library
            </h3>
            <p className="text-gray-600">
              Get full access to add, manage, and view your favorite YouTube videos
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

