import { SuperAdminSidebar } from '@/components/SuperAdminSidebar';

export default function SuperAdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen bg-biz-bg">
            <SuperAdminSidebar />

            <main className="flex-1 ml-72 p-8 overflow-y-auto">
                {children}
            </main>
        </div>
    );
}
