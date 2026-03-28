import { AdminSidebar } from "@/components/AdminSidebar";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>
            <AdminSidebar />
            <main className="flex-1 ml-[calc(18rem+2rem)] p-4 pr-6 pl-2 flex flex-col min-h-screen">
                <div className="flex-1 rounded-[2rem] bg-white shadow-sm border border-gray-100 p-8 flex flex-col relative overflow-hidden">
                    <div className="relative z-10 flex flex-col h-full">
                        {children}
                    </div>
                </div>
            </main>
        </>
    );
}
