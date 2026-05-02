import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Sidebar from '@/components/Sidebar';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) redirect('/login');

    const { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single();

    const userName = profile?.full_name || user.email || 'Team Member';

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            <Sidebar userName={userName} />
            <main style={{ flex: 1, padding: '2rem', minWidth: 0 }}>
                {children}
            </main>
        </div>
    );
}
