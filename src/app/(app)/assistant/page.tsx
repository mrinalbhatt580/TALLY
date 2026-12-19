import type { Metadata } from "next";
import { Chat } from "@/components/chat";

export const metadata: Metadata = { title: "Assistant" };

export default function AssistantPage() {
  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-3xl font-semibold">Assistant</h1>
        <p className="mt-1 text-ink-soft">Ask about your tickets or have it draft a reply. It only sees tickets you can access.</p>
      </header>
      <Chat />
    </div>
  );
}
