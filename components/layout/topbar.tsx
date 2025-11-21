import { auth } from "@/lib/auth";
import { User } from "lucide-react";

export async function Topbar() {
  const session = await auth();

  return (
    <div className="flex h-16 items-center justify-between border-b bg-background px-6">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-semibold">AI Teacher Assistant</h1>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <User className="h-4 w-4" />
          <span>{session?.user?.name || session?.user?.email}</span>
        </div>
      </div>
    </div>
  );
}
