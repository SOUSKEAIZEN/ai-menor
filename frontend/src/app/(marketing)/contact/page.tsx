"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2, Mail, MapPin, Send } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Input";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-12">
      <div className="max-w-2xl space-y-3">
        <Badge variant="secondary">Contact Us</Badge>
        <h1 className="text-4xl sm:text-5xl font-extrabold font-display text-[#481629]">
          Partner with AI mentor.
        </h1>
        <p className="text-base sm:text-lg text-[#786A70]">
          Have questions about institutional deployment, mentoring workflows, or platform support? Send us a message and our team will respond shortly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          {[
            {
              icon: Mail,
              label: "Institutional Inquiries",
              value: "advising@aimentor.edu",
              note: "Response within 1 business day",
            },
            {
              icon: Building2,
              label: "Campus Partnerships",
              value: "Universities & Academic Departments",
              note: "Custom onboarding & syllabus RAG setup",
            },
            {
              icon: MapPin,
              label: "Academic Support Hours",
              value: "Mon – Fri, 9:00 AM – 6:00 PM",
              note: "Dedicated mentor onboarding assistance",
            },
          ].map((item) => (
            <Card key={item.label} className="p-5 flex items-start gap-4">
              <div className="w-10 h-10 rounded-[12px] bg-[#FAEDF0] border border-[#EAC2CE] text-[#641E35] flex items-center justify-center shrink-0">
                <item.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#786A70]">
                  {item.label}
                </p>
                <p className="text-sm font-bold text-[#30252A] mt-0.5">{item.value}</p>
                <p className="text-xs text-[#786A70] mt-0.5">{item.note}</p>
              </div>
            </Card>
          ))}
        </div>

        <Card variant="solid" className="lg:col-span-7 p-6 sm:p-8">
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-12 h-12 rounded-[14px] bg-[#DDF3F0] text-[#168F91] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold font-display text-[#481629]">Message received</h2>
              <p className="text-sm text-[#786A70] max-w-md mx-auto">
                Thank you, <span className="font-semibold text-[#30252A]">{name}</span>. We&apos;ve logged your inquiry and will follow up at{" "}
                <span className="font-semibold text-[#641E35]">{email}</span>.
              </p>
              <Button
                variant="secondary"
                onClick={() => {
                  setSubmitted(false);
                  setName("");
                  setEmail("");
                  setMessage("");
                }}
              >
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="contact-name" className="block text-sm font-semibold text-[#30252A] mb-1.5">
                  Full Name
                </label>
                <Input
                  id="contact-name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Esha Khanna"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-sm font-semibold text-[#30252A] mb-1.5">
                  Email Address
                </label>
                <Input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="esha.k@university.edu"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-sm font-semibold text-[#30252A] mb-1.5">
                  Message
                </label>
                <Textarea
                  id="contact-message"
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your department, mentoring goals, or question..."
                />
              </div>

              <Button type="submit" size="lg" className="w-full">
                Send Message <Send className="w-4 h-4" />
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
