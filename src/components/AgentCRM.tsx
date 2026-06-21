/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { ChatMessage, HandoverStage, SmartSuggestion } from "../types";
import { 
  Sparkles, 
  Send, 
  Terminal, 
  Copy, 
  Check, 
  Info, 
  Activity, 
  FileText, 
  ShieldAlert, 
  UserCheck, 
  BrainCircuit, 
  Cpu, 
  Globe, 
  Bookmark, 
  ExternalLink 
} from "lucide-react";

interface AgentCRMProps {
  chatHistory: ChatMessage[];
  isEscalated: boolean;
  handoverStage: HandoverStage;
  conversationState: any;
  onAgentSendMessage: (text: string) => void;
}

export default function AgentCRM({
  chatHistory,
  isEscalated,
  handoverStage,
  conversationState,
  onAgentSendMessage
}: AgentCRMProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [inputText, setInputText] = useState("");
  const [assistSuggestions, setAssistSuggestions] = useState<SmartSuggestion[]>([]);
  const [customerSentiment, setCustomerSentiment] = useState({ label: "Steady", score: 85, color: "text-emerald-500 bg-emerald-500/10" });
  const [liveSummary, setLiveSummary] = useState("No escalated conversation active yet.");
  const crmChatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll CRM message viewport
  useEffect(() => {
    crmChatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  const handleCopyText = (text: string, field: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Extract customer message to run local simulated Agent Assist logic
  const lastCustomerMessage = [...chatHistory]
    .reverse()
    .find(m => m.sender === "user")?.text || "";

  // Dynamic simulated Agent Assist brain triggered when lastCustomerMessage changes
  useEffect(() => {
    if (!isEscalated) {
      setAssistSuggestions([]);
      setLiveSummary("Awaiting customer handoff...");
      return;
    }

    const msg = lastCustomerMessage.toLowerCase();

    // 1. Analyze Sentiment
    if (msg.includes("marah") || msg.includes("kecewa") || msg.includes("rugi") || msg.includes("lambat") || msg.includes("stolen") || msg.includes("urgent") || msg.includes("blokir") || msg.includes("stolen") || msg.includes("ilang")) {
      setCustomerSentiment({ label: "🚨 Critical / Anxious", score: 38, color: "text-rose-500 bg-rose-500/10" });
    } else if (msg.includes("tanya") || msg.includes("bagaimana") || msg.includes("cara") || msg.includes("pocket") || msg.includes("bunga") || msg.includes("limits")) {
      setCustomerSentiment({ label: "⚡ Inquiring / Curious", score: 72, color: "text-amber-500 bg-amber-500/10" });
    } else if (msg.includes("terima kasih") || msg.includes("makasih") || msg.includes("done") || msg.includes("thank") || msg.includes("mantap") || msg.includes("ok")) {
      setCustomerSentiment({ label: "🎉 Delight / Grateful", score: 98, color: "text-emerald-500 bg-emerald-500/10" });
    } else {
      setCustomerSentiment({ label: "Neutral / Cooperative", score: 80, color: "text-[#ffaa00] bg-[#ffaa00]/10" });
    }

    // 2. Generate Live Summary
    if (!msg) {
      setLiveSummary("Live handoff established. Preparing translation and intent profiling...");
    } else {
      const displaySummary = `Customer is looking for assistance with "${lastCustomerMessage.length > 50 ? lastCustomerMessage.slice(0, 50) + '...' : lastCustomerMessage}". Jago support queue prioritized this ticket.`;
      setLiveSummary(displaySummary);
    }

    // 3. Generate Smart Agent Assist responses & documents
    let matches: SmartSuggestion[] = [];

    if (msg.includes("pocket") || msg.includes("kantong") || msg.includes("tabung")) {
      matches = [
        { text: "Tentu! Saya bantu jelaskan cara membuat Jago Pocket. Buka aplikasi Jago, klik '+' di halaman utama, lalu pilih tipe Pocket sesuai keinginan Anda.", category: "reply" },
        { text: "Jago Pocket memiliki fitur pocket bersama, sehingga Anda bisa patungan atau berkolaborasi menabung dengan kerabat terdekat.", category: "reply" },
        { text: "FAQ: Membuka Jago Pocket Tabungan vs Jago Pocket Pengeluaran", category: "faq" },
        { text: "Daftarkan Pocket Baru", category: "action", actionId: "pocket_create" }
      ];
    } else if (msg.includes("bunga") || msg.includes("interest") || msg.includes("biaya")) {
      matches = [
        { text: "Untuk suku bunga Bank Jago, Pocket Tabungan kami menawarkan bunga kompetitif mulai dari 3.75% hingga 5% p.a. tanpa biaya administrasi bulanan.", category: "reply" },
        { text: "Apakah ada tipe simpanan tertentu seperti Kantong Terkunci (Locked Pocket) yang ingin Anda tanyakan mengenai suku bunganya?", category: "reply" },
        { text: "FAQ: Rincian Tarif Suku Bunga Simpanan Aktif 2026", category: "faq" },
        { text: "Kalkulasi Proyeksi Bunga", category: "action", actionId: "calc_interest" }
      ];
    } else if (msg.includes("blokir") || msg.includes("stolen") || msg.includes("ilang") || msg.includes("card") || msg.includes("kartu")) {
      matches = [
        { text: "Saya turut prihatin atas hal tersebut. Baik, demi keamanan saldo Anda, mari kita lakukan pemblokiran sementara Jago Visa Debit Card Anda saat ini.", category: "reply" },
        { text: "Bisa konfirmasikan 4 angka terakhir kartu debit Anda atau nama Pocket yang terhubung agar saya bantu verifikasi?", category: "reply" },
        { text: "FAQ: Perlindungan Transaksi & Blokir Kartu Segera", category: "faq" },
        { text: "Blokir Kartu Debit Segera", category: "action", actionId: "card_block" }
      ];
    } else {
      matches = [
        { text: "Halo, nama saya Hizkia Gunawan dari Live Service Bank Jago. Saya siap membantu keluhan Anda hari ini. Ada yang bisa saya bantu lebih detail?", category: "reply" },
        { text: "Baik, mohon tunggu sebentar ya, saya sedang mengecek status profil akun Jago Anda di sistem internal kami.", category: "reply" },
        { text: "FAQ: Panduan Umum Nasabah Care Baru", category: "faq" },
        { text: "Verifikasi KYC Nasabah", category: "action", actionId: "verify_kyc" }
      ];
    }

    setAssistSuggestions(matches);
  }, [lastCustomerMessage, isEscalated]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onAgentSendMessage(inputText.trim());
    setInputText("");
  };

  const handleApplySuggestion = (text: string) => {
    setInputText(text);
  };

  return (
    <div className="bg-[#0f172a] border border-neutral-800 rounded-3xl shadow-xl h-[760px] flex flex-col justify-between overflow-hidden text-neutral-200">
      
      {/* CRM Console Top Bar Header */}
      <div className="bg-[#1e293b] px-6 py-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center font-bold text-zinc-900 shadow-md">
            J
          </div>
          <div>
            <h2 className="font-bold text-sm tracking-wide text-neutral-100 uppercase">Jago CCAI Agent Console</h2>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`w-2.5 h-2.5 rounded-full ${isEscalated ? "bg-cyan-400 animate-ping" : "bg-[#ffaa00]"}`}></span>
              <span className="text-[10px] text-zinc-400 font-medium">
                {isEscalated ? "ACTIVE TICKET #3934" : "Agent Assist ready • Hizkia G."}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <span className="bg-[#0f172a] text-[#ffaa00] px-3 py-1.5 rounded-md border border-slate-800 flex items-center gap-1">
            <Cpu className="w-3.5 h-3.5" />
            <span>AGENT_ID: JAGO-CX-301</span>
          </span>
        </div>
      </div>

      {/* CRM Dashboard Split Area */}
      <div className="flex-1 flex min-h-0">
        
        {/* PANEL A: SYSTEM IDENTIFIERS / LOG PANEL */}
        <div className="w-80 border-r border-slate-800/80 bg-[#0b0f19] p-4 flex flex-col justify-between overflow-y-auto shrink-0 select-text">
          <div className="space-y-4">
            
            {/* Connection Block Header */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-[#ffaa00]" />
                <span>GCP Session Metadata</span>
              </span>
              <Activity className={`w-4 h-4 ${isEscalated ? "text-cyan-400 animate-pulse" : "text-neutral-600"}`} />
            </div>

            {/* Conversation Name Identifier */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
                <span>Conversation Path:</span>
                <button 
                  onClick={() => handleCopyText(conversationState?.conversationName || "", "conv")}
                  className="p-1 hover:bg-slate-800 text-slate-500 hover:text-white rounded"
                  title="Copy path identifier"
                >
                  {copiedField === "conv" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <div className="p-2 py-1.5 rounded bg-slate-950 font-mono text-[9.5px] border border-slate-800 break-all text-neutral-300 min-h-12 leading-normal">
                {conversationState?.conversationName || (
                  <span className="text-neutral-600 italic">No dynamic session. Click &apos;Bank Jago&apos; inside WhatsApp to establish connection...</span>
                )}
              </div>
            </div>

            {/* End user Participant Name */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
                <span>Customer Participant Path:</span>
                <button 
                  onClick={() => handleCopyText(conversationState?.customerParticipantName || "", "user_part")}
                  className="p-1 hover:bg-slate-800 text-slate-500 hover:text-white rounded"
                  title="Copy participant ID"
                >
                  {copiedField === "user_part" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <div className="p-2 py-1.5 rounded bg-slate-950 font-mono text-[9.5px] border border-slate-800 break-all text-neutral-300 min-h-12 leading-normal">
                {conversationState?.customerParticipantName || (
                  <span className="text-neutral-600 italic">Awaiting end_user initialization...</span>
                )}
              </div>
            </div>

            {/* Human Agent Participant Name */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
                <span>Human Agent Path:</span>
                <button 
                  onClick={() => handleCopyText(conversationState?.agentParticipantName || "", "agent_part")}
                  className="p-1 hover:bg-slate-800 text-slate-500 hover:text-white rounded"
                  title="Copy agent ID"
                >
                  {copiedField === "agent_part" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <div className="p-2 py-1.5 rounded bg-slate-950 font-mono text-[9.5px] border border-slate-800 break-all text-emerald-400 font-semibold min-h-12 leading-normal flex items-center">
                {conversationState?.agentParticipantName ? (
                  conversationState.agentParticipantName
                ) : (
                  <span className="text-neutral-600 italic font-normal">Awaiting live trigger handoff escalation...</span>
                )}
              </div>
            </div>

            {/* Token Block Key */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-400">
                <span>Temporary OAuth JWT Token:</span>
                <button 
                  onClick={() => handleCopyText(conversationState?.agentAssistAccessToken || "", "token")}
                  className="p-1 hover:bg-slate-800 text-slate-500 hover:text-white rounded"
                  title="Copy session JWT"
                >
                  {copiedField === "token" ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <div className="p-2 rounded bg-slate-950 font-mono text-[9px] border border-slate-800 text-slate-500 break-all h-20 overflow-y-auto leading-normal">
                {conversationState?.agentAssistAccessToken ? (
                  conversationState.agentAssistAccessToken
                ) : (
                  <span className="text-[#3e4451] italic">Token is dynamically queried from Cloud Run / GET SECURE AUTH CREDENTIALS on escalation...</span>
                )}
              </div>
            </div>
          </div>

          {/* Quick instructions block */}
          <div className="mt-6 bg-[#ffaa00]/5 border border-[#ffaa00]/20 rounded-xl p-3 text-xs leading-normal">
            <div className="flex items-center gap-1 font-semibold text-amber-400 mb-1">
              <Info className="w-3.5 h-3.5" />
              <span>Diagnostic Instructions</span>
            </div>
            <p className="text-[#94a3b8] text-[11px]">
              Ask Bank Jago Care to transfer you to a human (e.g., type <strong className="text-zinc-300">&quot;hubungkan ke agen&quot;</strong> or ask for a real person). Dialogue triggers will execute a handoff, revealing full credentials and letting you type replies!
            </p>
          </div>
        </div>

        {/* PANEL B: ACTIVE CONVERSATION CONTEXT & AGENT ASSIST PANELS */}
        <div className="flex-1 flex flex-col lg:flex-row min-w-0">
          
          {/* MIDDLE: THE CONVERSATION LOGS AT AGENT SIDE */}
          <div className="flex-1 flex flex-col min-w-0 border-r border-slate-800">
            {/* Conversation logs header */}
            <div className="px-4 py-3 bg-[#131a26] border-b border-slate-800 flex items-center justify-between text-xs font-semibold">
              <span className="text-slate-300">Live Workspace Stream</span>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/25">
                {isEscalated ? "● Customer Connected" : "○ Agent Passive"}
              </span>
            </div>

            {/* Conversation Window */}
            <div className="flex-1 p-4 overflow-y-auto bg-slate-950/40 flex flex-col gap-3">
              {chatHistory.filter(c => c.sender !== "system").map((msg) => {
                const isCustomer = msg.sender === "user";
                const isSystem = msg.sender === "system";

                return (
                  <div 
                    key={msg.id}
                    className={`flex flex-col max-w-[85%] ${isCustomer ? "self-start" : "self-end"}`}
                  >
                    {/* Identification tags */}
                    <span className="text-[9px] text-[#94a3b8] font-bold px-1.5 uppercase select-none mb-0.5 flex items-center gap-1">
                      {isCustomer ? (
                        <>
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                          <span>CUSTOMER (END_USER)</span>
                        </>
                      ) : (
                        <>
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                          <span>{msg.sender === "bot" ? "AUTOMATED BOT (CX)" : "MY RESPONSE (HUMAN)"}</span>
                        </>
                      )}
                    </span>

                    {/* Chat Bubble inside CRM */}
                    <div className={`p-3 rounded-xl text-xs leading-normal ${
                      isCustomer 
                        ? "bg-[#1e293b] text-neutral-100 border border-slate-800" 
                        : msg.sender === "bot"
                        ? "bg-[#111b21]/80 text-[#94a3b8] border border-slate-800/60"
                        : "bg-amber-600/15 text-neutral-200 border border-amber-500/20"
                    }`}>
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                      <span className="text-[9px] text-slate-500 block text-right mt-1">{msg.timestamp}</span>
                    </div>
                  </div>
                );
              })}
              <div ref={crmChatEndRef} />
            </div>

            {/* Agent text input form */}
            <form onSubmit={handleSend} className="p-3 bg-[#131a26] border-t border-slate-800 flex items-center gap-2 select-text shrink-0">
              <input 
                type="text"
                placeholder={isEscalated ? "Send response to customer WhatsApp widget..." : "System locked. Escalation handoff inactive."}
                disabled={!isEscalated}
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-800/80 rounded-xl px-4 py-2.5 text-xs text-neutral-100 outline-none placeholder-slate-600 focus:border-[#ffaa00]/50"
              />
              <button
                type="submit"
                disabled={!isEscalated || !inputText.trim()}
                className={`p-2.5 rounded-xl transition-colors cursor-pointer flex items-center justify-center shrink-0 ${
                  isEscalated && inputText.trim()
                    ? "bg-[#ffaa00] text-zinc-950 hover:bg-[#ffb41a]"
                    : "bg-slate-800 text-slate-500 cursor-not-allowed"
                }`}
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* RIGHT: AGENT ASSIST AI ADVICE FEED */}
          <div className="w-full lg:w-72 bg-[#0d131f] flex flex-col justify-between overflow-y-auto">
            
            {/* Assist Side Panel Header */}
            <div>
              <div className="px-4 py-3 bg-[#111824] border-b border-slate-800/80 flex items-center gap-1.5 text-xs font-semibold text-amber-400 select-none">
                <Sparkles className="w-4 h-4 animate-pulse text-amber-500" />
                <span className="tracking-wide">Agent Assist Insight Feed</span>
              </div>

              {/* Sentiment & Intent Gauges */}
              <div className="p-4 space-y-4">
                {/* 1. Live Sentiment Meter */}
                <div className="bg-[#1e293b]/20 p-3 rounded-xl border border-slate-800/40">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                    <span className="flex items-center gap-1">
                      <BrainCircuit className="w-3.5 h-3.5 text-amber-500" />
                      <span>User Mood Profile</span>
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${customerSentiment.color}`}>
                      {customerSentiment.label}
                    </span>
                  </div>
                  {/* Gauge bar */}
                  <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden mt-3 border border-slate-800">
                    <div 
                      className={`h-full transition-all duration-500 ${customerSentiment.score < 50 ? "bg-rose-500" : customerSentiment.score < 80 ? "bg-amber-400" : "bg-emerald-500"}`}
                      style={{ width: `${customerSentiment.score}%` }}
                    ></div>
                  </div>
                </div>

                {/* 2. Customer Summary */}
                <div className="bg-[#1e293b]/20 p-3 rounded-xl border border-slate-800/40">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">Dialog Flow summary</span>
                  <p className="text-xs text-neutral-300 leading-normal italic">
                    &ldquo;{liveSummary}&rdquo;
                  </p>
                </div>

                {/* 3. Real-Time Smart Replies */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block pl-1">Smart Suggested draft</span>
                  {assistSuggestions.length === 0 ? (
                    <div className="p-4 rounded-xl border border-dashed border-slate-800 text-center text-xs text-slate-500">
                      Smart replies populate on customer triggers...
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {assistSuggestions.map((sug, i) => {
                        if (sug.category === "reply") {
                          return (
                            <div 
                              key={i}
                              onClick={() => handleApplySuggestion(sug.text)}
                              className="p-3 rounded-xl bg-[#0f172a] border border-slate-800/80 hover:bg-[#ffaa00]/10 hover:border-[#ffaa00]/30 transition-all cursor-pointer group shadow-xs select-text text-left"
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-[9px] bg-slate-800 text-[#ffaa00] px-1.5 py-0.5 rounded font-extrabold leading-none uppercase">DRAFT REPLY</span>
                                <span className="text-[9px] text-[#ffaa00] font-semibold opacity-0 group-hover:opacity-100 transition-opacity">Apply &rarr;</span>
                              </div>
                              <p className="text-[11px] text-neutral-300 group-hover:text-white leading-normal">
                                {sug.text}
                              </p>
                            </div>
                          );
                        } else if (sug.category === "faq") {
                          return (
                            <div 
                              key={i}
                              className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start gap-2 select-text text-left"
                            >
                              <Bookmark className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                              <div className="min-w-0">
                                <span className="text-[9px] font-bold text-slate-500 uppercase">Knowledge article match</span>
                                <h4 className="text-[11px] text-emerald-400 font-semibold truncate leading-tight mt-0.5">
                                  {sug.text.substring(5)}
                                </h4>
                                <span className="text-[9px] text-slate-500 block mt-0.5">Confidence Score: 94.2%</span>
                              </div>
                            </div>
                          );
                        } else {
                          return (
                            <div 
                              key={i}
                              className="self-stretch bg-amber-500/10 border border-amber-500/30 p-2.5 rounded-xl flex items-center justify-between text-left cursor-pointer hover:bg-amber-500/20 active:scale-98 transition-transform select-text"
                            >
                              <div className="flex items-center gap-2">
                                <Cpu className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                                <span className="text-[10px] text-amber-400 font-bold uppercase">{sug.text}</span>
                              </div>
                              <span className="text-[9px] text-amber-500">Run Action</span>
                            </div>
                          );
                        }
                      })}
                    </div>
                  )}
                </div>

              </div>
            </div>

            {/* AI Assist telemetry status */}
            <div className="p-3 bg-[#111824] border-t border-slate-800/80 font-mono text-[9px] text-slate-500 flex justify-between select-none shrink-0">
              <span className="flex items-center gap-1">
                <Globe className="w-2.5 h-2.5 text-emerald-500" />
                <span>NLU Engine: v3-Alpha1</span>
              </span>
              <span>latency: 48ms</span>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
