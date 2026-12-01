"use client";

import React, { useState } from "react";
import { Bookmark, BookOpen, Download, ExternalLink, FileText, Search, Sparkles, Video } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { useDemoStore, type Resource } from "@/store/demo-state";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { PageHeader } from "@/components/ui/PageHeader";
import { PageEntrance } from "@/components/ui/MotionPrimitives";
import { cn } from "@/lib/utils";

export default function Resources() {
  const { resources, toggleResourceSaved } = useDemoStore(
    useShallow((s) => ({
      resources: s.resources,
      toggleResourceSaved: s.toggleResourceSaved,
    }))
  );
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"All" | "Video" | "Article" | "Interactive" | "Saved">("All");
  const [activeResource, setActiveResource] = useState<Resource | null>(null);

  const filtered = resources.filter((res) => {
    const matchesSearch =
      res.title.toLowerCase().includes(query.toLowerCase()) ||
      res.subjectName.toLowerCase().includes(query.toLowerCase());
    if (!matchesSearch) return false;
    if (filter === "Saved") return res.saved;
    if (filter === "All") return true;
    return res.type === filter;
  });

  const getIcon = (type: string) => {
    switch (type) {
      case "Video":
        return <Video className="w-7 h-7 text-[#168F91]" />;
      case "Article":
        return <FileText className="w-7 h-7 text-[#641E35]" />;
      case "Interactive":
        return <BookOpen className="w-7 h-7 text-[#168F91]" />;
      default:
        return <FileText className="w-7 h-7 text-[#786A70]" />;
    }
  };

  return (
    <PageEntrance className="space-y-6 pb-8">
      <PageHeader
        eyebrow="Curated Library"
        title="Learning Resources"
        description="Targeted videos, readings, and interactive tools matched to your course progress."
        action={
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#786A70]" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search resources..."
              className="pl-10"
            />
          </div>
        }
      />

      <div className="flex flex-wrap gap-2">
        {(["All", "Video", "Article", "Interactive", "Saved"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={cn(
              "px-3.5 py-1.5 rounded-[11px] text-xs font-semibold transition-all cursor-pointer",
              filter === tab
                ? "bg-[#641E35] text-white"
                : "bg-white border border-[#EADFE2] text-[#786A70] hover:text-[#641E35]"
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-5 h-5" />}
          title="No matching resources"
          description="Try clearing your search query or selecting a different resource filter."
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((res) => (
            <Card key={res.id} variant="interactive" className="p-5 flex flex-col justify-between gap-4 relative">
              <div>
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div className="w-12 h-12 rounded-[14px] bg-[#FAEDF0]/75 border border-[#EAC2CE]/70 flex items-center justify-center">
                    {getIcon(res.type)}
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleResourceSaved(res.id)}
                    aria-label={res.saved ? "Remove bookmark" : "Bookmark resource"}
                    className="p-2 rounded-[10px] bg-[#FBF8F7] border border-[#EADFE2] hover:border-[#641E35]/40 transition-colors cursor-pointer"
                  >
                    <Bookmark
                      className={cn(
                        "w-4 h-4",
                        res.saved ? "fill-[#641E35] text-[#641E35]" : "text-[#786A70]"
                      )}
                    />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <Badge variant="secondary">{res.subjectId.toUpperCase()}</Badge>
                  <Badge variant="ai">{res.type}</Badge>
                  <span className="text-xs text-[#786A70]">{res.duration}</span>
                </div>

                <h3 className="font-bold font-display text-base text-[#30252A] mb-1.5">
                  {res.title}
                </h3>
                <p className="text-xs text-[#786A70] leading-relaxed">{res.why}</p>
              </div>

              <div className="flex gap-2 pt-2">
                <Button size="sm" className="flex-1" onClick={() => setActiveResource(res)}>
                  <ExternalLink className="w-3.5 h-3.5" /> Open
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  aria-label="Download resource"
                  onClick={() => setActiveResource(res)}
                >
                  <Download className="w-3.5 h-3.5" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(activeResource)}
        onClose={() => setActiveResource(null)}
        title={activeResource?.title || ""}
        description={
          activeResource
            ? `${activeResource.subjectName} • ${activeResource.type} • ${activeResource.difficulty} (${activeResource.duration})`
            : ""
        }
      >
        {activeResource && (
          <div className="space-y-4">
            <div className="p-4 rounded-[14px] bg-[#DDF3F0]/65 border border-[#35B6B0]/35 space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#168F91] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Why AI Mentor Recommended This
              </p>
              <p className="text-sm text-[#30252A]">{activeResource.why}</p>
            </div>
            <div className="flex justify-end gap-2.5">
              <Button
                variant="secondary"
                onClick={() => toggleResourceSaved(activeResource.id)}
              >
                <Bookmark className="w-4 h-4" />
                {resources.find((r) => r.id === activeResource.id)?.saved ? "Saved" : "Save for Later"}
              </Button>
              <Button onClick={() => setActiveResource(null)}>Done</Button>
            </div>
          </div>
        )}
      </Modal>
    </PageEntrance>
  );
}
