"use client";

import React, { useState } from "react";
import { ArrowLeft, Search, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { cn } from "@/lib/utils";

interface Thread {
  id: string;
  name: string;
  program: string;
  messages: { sender: "mentor" | "student"; text: string; time: string }[];
}

const initialThreads: Thread[] = [
  {
    id: "t1",
    name: "ABC 1",
    program: "Computer Science Student",
    messages: [
      { sender: "mentor", text: "Make sure you review chapter 4 before the quiz.", time: "10:15 AM" },
      { sender: "student", text: "Thanks for the help today! I will review it.", time: "10:18 AM" },
    ],
  },
  {
    id: "t2",
    name: "ABC 2",
    program: "Computer Science Student",
    messages: [
      { sender: "student", text: "Can we reschedule tomorrow's attendance check-in?", time: "Yesterday" },
    ],
  },
  {
    id: "t3",
    name: "ABC 3",
    program: "Engineering Student",
    messages: [
      { sender: "mentor", text: "Shared extra Data Structures graph practice notes.", time: "2 days ago" },
    ],
  },
];

export default function MessagesPage() {
  const [threads, setThreads] = useState<Thread[]>(initialThreads);
  const [activeId, setActiveId] = useState("t1");
  const [mobileShowThread, setMobileShowThread] = useState(false);
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");

  const filteredThreads = threads.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase())
  );
  const activeThread = threads.find((t) => t.id === activeId) ?? threads[0];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              messages: [...t.messages, { sender: "mentor", text: draft.trim(), time: "Just now" }],
            }
          : t
      )
    );
    setDraft("");
  };

  return (
    <PageEntrance className="flex flex-col lg:h-[calc(100dvh-8.5rem)] min-h-0 space-y-4">
      <PageHeader
        eyebrow="Communication"
        title="Messages"
        description="Direct conversations and academic follow-ups with your assigned students."
        className="mb-0"
      />

      <div className="flex-1 min-h-[420px] sm:min-h-[500px] grid grid-cols-1 md:grid-cols-12 gap-4 overflow-hidden">
        {/* Thread List */}
        <Card
          className={cn(
            "md:col-span-4 flex flex-col overflow-hidden",
            mobileShowThread ? "hidden md:flex" : "flex"
          )}
        >
          <div className="p-3.5 border-b border-[#EADFE2]">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#786A70] w-4 h-4" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search students..."
                className="pl-10"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar divide-y divide-[#EADFE2]">
            {filteredThreads.map((t) => {
              const lastMsg = t.messages[t.messages.length - 1];
              const isSelected = t.id === activeThread.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setActiveId(t.id);
                    setMobileShowThread(true);
                  }}
                  className={cn(
                    "w-full text-left p-4 transition-colors cursor-pointer",
                    isSelected ? "bg-[#FAEDF0]/80" : "hover:bg-[#FBF8F7]"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#30252A]">{t.name}</span>
                    <span className="text-[11px] text-[#786A70]">{lastMsg?.time}</span>
                  </div>
                  <p className="text-xs text-[#786A70] truncate mt-1">{lastMsg?.text}</p>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Conversation View */}
        <Card
          className={cn(
            "md:col-span-8 flex flex-col overflow-hidden",
            mobileShowThread ? "flex" : "hidden md:flex"
          )}
        >
          <div className="p-4 border-b border-[#EADFE2] flex items-center gap-3 bg-white/80">
            <button
              type="button"
              onClick={() => setMobileShowThread(false)}
              className="md:hidden p-2 rounded-[10px] bg-[#FAEDF0] text-[#641E35]"
              aria-label="Back to conversations"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h2 className="font-bold text-base text-[#30252A]">{activeThread.name}</h2>
              <p className="text-xs text-[#786A70]">{activeThread.program}</p>
            </div>
          </div>

          <div className="flex-1 p-4 sm:p-5 overflow-y-auto custom-scrollbar flex flex-col gap-3 bg-[#FBF8F7]/60">
            {activeThread.messages.map((msg, i) => (
              <div
                key={i}
                className={cn(
                  "max-w-[82%] p-3.5 rounded-[16px] text-sm",
                  msg.sender === "mentor"
                    ? "self-end bg-[#641E35] text-white rounded-tr-[4px]"
                    : "self-start bg-white border border-[#EADFE2] text-[#30252A] rounded-tl-[4px]"
                )}
              >
                <p>{msg.text}</p>
                <p
                  className={cn(
                    "text-[10px] mt-1",
                    msg.sender === "mentor" ? "text-[#F4DCE2]" : "text-[#786A70]"
                  )}
                >
                  {msg.time}
                </p>
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="p-3.5 border-t border-[#EADFE2] bg-white flex gap-2">
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Message ${activeThread.name}...`}
              className="flex-1"
            />
            <Button type="submit" size="icon" aria-label="Send message">
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </Card>
      </div>
    </PageEntrance>
  );
}
