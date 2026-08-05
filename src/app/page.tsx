'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { MessageSquare, Sparkles } from 'lucide-react';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        router.replace('/chat');
      } else {
        router.replace('/login');
      }
    });
  }, [router]);

  return (
    <main className="flex-1 flex flex-col items-center justify-center p-6 bg-dark-950">
      <div className="flex flex-col items-center space-y-4 animate-pulse">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center shadow-xl shadow-brand-500/20">
          <MessageSquare className="w-8 h-8 text-white" />
        </div>
        <div className="flex items-center space-x-2 text-gray-300 text-sm font-semibold">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>Carregando Belmont Chat...</span>
        </div>
      </div>
    </main>
  );
}
