/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { Contact, ChatMessage, HandoverStage } from "../types";
import { WHATSAPP_CONTACTS } from "../constants";
import { 
  Send, 
  Search, 
  Camera, 
  CheckCheck, 
  User, 
  Phone, 
  Video, 
  ArrowLeft, 
  ShieldCheck, 
  MoreVertical, 
  Paperclip,
  Smile,
  Mic,
  Loader2,
  AlertCircle,
  HelpCircle,
  Sparkles
} from "lucide-react";

interface WhatsAppDeviceProps {
  chatHistory: ChatMessage[];
  setChatHistory: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  isEscalated: boolean;
  setIsEscalated: (val: boolean) => void;
  handoverStage: HandoverStage;
  setHandoverStage: (stage: HandoverStage) => void;
  handoverLogs: string[];
  setHandoverLogs: React.Dispatch<React.SetStateAction<string[]>>;
  conversationState: any;
  setConversationState: (state: any) => void;
  onCustomerSendMessage: (text: string) => Promise<void>;
  isInitializing: boolean;
  initSession: () => Promise<void>;
  resetAllSessions?: () => void;
}

export default function WhatsAppDevice({
  chatHistory,
  setChatHistory,
  isEscalated,
  setIsEscalated,
  handoverStage,
  setHandoverStage,
  handoverLogs,
  setHandoverLogs,
  conversationState,
  setConversationState,
  onCustomerSendMessage,
  isInitializing,
  initSession,
  resetAllSessions
}: WhatsAppDeviceProps) {
  const [currentContact, setCurrentContact] = useState<Contact | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to chat bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  const filteredContacts = WHATSAPP_CONTACTS.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleContactClick = (contact: Contact) => {
    setCurrentContact(contact);
    if (contact.id === "bank_jago" && !conversationState?.conversationName && !isInitializing) {
      initSession();
    }
  };

  const handleBackToHome = () => {
    setCurrentContact(null);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSending || isInitializing) return;

    const textToSend = inputText.trim();
    setInputText("");
    setIsSending(true);

    try {
      await onCustomerSendMessage(textToSend);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  // Customer picked an option from a bot dropdown widget: lock the widget and send the value.
  const handleOptionSelect = async (msgId: string, value: string) => {
    if (isSending || isInitializing) return;
    setChatHistory(prev => prev.map(m => (m.id === msgId ? { ...m, optionsUsed: true } : m)));
    setIsSending(true);
    try {
      await onCustomerSendMessage(value);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="flex flex-col items-center">
      {/* Smartphone frame container (Premium Light Chrome/Silver/Platinum styling) */}
      <div className="relative w-[375px] h-[760px] bg-neutral-100 rounded-[48px] border-[12px] border-slate-300 shadow-2xl overflow-hidden flex flex-col cursor-default select-none transition-all hover:border-slate-400">
        
        {/* Dynamic Notch / Island */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-b-2xl z-50 flex items-center justify-between px-4">
          <div className="w-2.5 h-2.5 rounded-full bg-neutral-900 border border-neutral-700"></div>
          <div className="w-10 h-1 bg-neutral-900 rounded-full"></div>
        </div>

        {/* Device Status Bar (Light mode matches WhatsApp teal header) */}
        <div className="bg-[#005e4c] text-white h-11 pt-4 px-6 flex justify-between items-center text-xs font-semibold z-40 select-none">
          <span>12:30</span>
          <div className="flex items-center gap-1.5">
            {/* Battery, Wifi, Signal indicators */}
            <div className="flex gap-1 items-end">
              <div className="w-1 h-1.5 bg-white rounded-2xs"></div>
              <div className="w-1 h-2.5 bg-white rounded-2xs"></div>
              <div className="w-1 h-3.5 bg-white rounded-2xs"></div>
            </div>
            <span className="text-[10px] tracking-wide bg-[#004d3e] px-1 py-0.5 rounded-xs text-[#25d366] font-bold">5G</span>
          </div>
        </div>

        {/* Smartphone screen contents */}
        <div className="flex-1 bg-[#ffffff] overflow-hidden flex flex-col relative text-[#111b21] font-sans select-text">
          
          {/* SCREEN 1: WHATSAPP HOME / CHATS LIST (LIGHT MODE) */}
          {!currentContact ? (
            <div className="flex flex-col h-full bg-[#ffffff] text-[#111b21] font-sans">
              
              {/* WhatsApp App Branding Header (Original Deep Teal Green) */}
              <div className="px-5 pt-4 pb-3 bg-[#008069] flex justify-between items-center text-white shrink-0 shadow-sm">
                <span className="text-xl font-bold tracking-wide">WhatsApp</span>
                <div className="flex items-center gap-5 text-emerald-100">
                  <Camera className="w-5.5 h-5.5 hover:text-white cursor-pointer" />
                  <Search className="w-5.5 h-5.5 hover:text-white cursor-pointer" />
                  <MoreVertical className="w-5.5 h-5.5 hover:text-white cursor-pointer" />
                </div>
              </div>

              {/* Meta AI Search Bar (Original WhatsApp Light styling) */}
              <div className="px-4 py-2 bg-[#ffffff]">
                <div className="relative flex items-center bg-[#f0f2f5] rounded-full px-4 py-2 hover:bg-[#e9ebed] transition-colors">
                  <Search className="w-4 h-4 text-slate-500 mr-2.5" />
                  <input 
                    type="text" 
                    placeholder="Search or ask Meta AI"
                    className="bg-transparent border-none outline-none text-sm text-[#111b21] w-full placeholder-slate-500 font-normal"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery("")} className="text-xs text-slate-500 hover:text-slate-800 font-semibold px-1">Clear</button>
                  )}
                </div>
              </div>

              {/* Filter Chips (Light theme versions) */}
              <div className="flex gap-2 px-4 py-1.5 bg-[#ffffff] border-b border-slate-100 shrink-0">
                {["All", "Unread", "Groups"].map((chip, idx) => (
                  <button 
                    key={chip} 
                    className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                      idx === 0 
                        ? "bg-[#e7f5f0] text-[#006e57]" 
                        : "bg-[#f0f2f5] text-slate-600 hover:bg-[#e9ebed]"
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {/* Contacts Chat List */}
              <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
                {filteredContacts.map((contact) => (
                  <div 
                    key={contact.id}
                    onClick={() => handleContactClick(contact)}
                    className="flex items-center gap-3.5 px-4 py-3.5 hover:bg-slate-50 cursor-pointer active:bg-slate-100 transition-colors relative"
                  >
                    {/* Avatar Block */}
                    <div className="relative">
                      {contact.id === "bank_jago" ? (
                        <div className="w-[50px] h-[50px] bg-[#fffbf0] rounded-full flex items-center justify-center border-2 border-[#ffaa00] overflow-hidden shadow-xs">
                          <img src={contact.avatarUrl} alt="Bank Jago" className="w-[85%] h-[85%] object-contain" />
                        </div>
                      ) : (
                        <div className="w-[50px] h-[50px] bg-slate-200 rounded-full flex items-center justify-center text-slate-600 font-bold text-sm shadow-2xs">
                          {contact.name.split(" ").map(n => n[0]).join("")}
                        </div>
                      )}
                      
                      {/* Live verification dot / online marker */}
                      {contact.isVerified && (
                        <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 bg-[#25d366] rounded-full border-2 border-white"></span>
                      )}
                    </div>

                    {/* Meta info of Chat */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[#111b21] font-bold text-[15px] truncate ${contact.id === "bank_jago" ? "text-[#e09000]" : ""}`}>
                            {contact.name}
                          </span>
                          {contact.isVerified && (
                            <ShieldCheck className="w-4 h-4 text-[#25d366] fill-[#25d366]/10 shrink-0" />
                          )}
                        </div>
                        <span className={`text-xs font-semibold shrink-0 ${contact.unreadCount ? "text-[#25d366]" : "text-slate-500"}`}>
                          {contact.timestamp}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mt-1">
                        <p className="text-[13px] text-slate-500 truncate pr-4">
                          {contact.id === "bank_jago" && conversationState?.conversationName ? (
                            <span className="text-[#008069] font-semibold italic">Line connected • Live chat</span>
                          ) : contact.subtitle}
                        </p>
                        
                        {/* Badges / Pin Indicators */}
                        {contact.id === "bank_jago" && conversationState?.conversationName ? (
                          <span className="h-5 px-2 bg-[#e09000] text-white rounded-full text-[9px] font-extrabold flex items-center justify-center select-none shadow-xs uppercase tracking-wider">
                            ACTIVE
                          </span>
                        ) : contact.unreadCount && contact.unreadCount > 0 ? (
                          <span className="h-5 w-5 bg-[#25d366] text-white rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 shadow-xs">
                            {contact.unreadCount}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Floating Action Button (Beautiful original WhatsApp Green) */}
              <div className="absolute bottom-6 right-6">
                <div className="w-14 h-14 bg-[#25d366] rounded-full flex items-center justify-center text-white shadow-xl cursor-pointer hover:bg-[#20ba5a] hover:scale-105 active:scale-95 transition-all">
                  <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
                    <path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 9h12v2H6V9zm8 5H6v-2h8v2zm4-6H6V6h12v2z"/>
                  </svg>
                </div>
              </div>

              {/* Bottom Nav Bar (Light Theme) */}
              <div className="h-16 border-t border-slate-100 bg-slate-50/95 backdrop-blur-md flex justify-around items-center text-[10px] text-slate-500 font-bold shrink-0">
                <div className="flex flex-col items-center gap-1 text-[#008069] font-extrabold cursor-pointer">
                  <div className="bg-[#e7f5f0] px-4.5 py-1 rounded-full relative">
                    <svg className="w-5.5 h-5.5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                  <span>Chats</span>
                </div>
                <div className="flex flex-col items-center gap-1 cursor-pointer hover:text-slate-800 transition-colors">
                  <svg className="w-5.5 h-5.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 100-6 3 3 0 000 6z" />
                  </svg>
                  <span>Updates</span>
                </div>
                <div className="flex flex-col items-center gap-1 cursor-pointer hover:text-slate-800 transition-colors">
                  <svg className="w-5.5 h-5.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <span>Communities</span>
                </div>
                <div className="flex flex-col items-center gap-1 cursor-pointer hover:text-slate-800 transition-colors">
                  <svg className="w-5.5 h-5.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span>Calls</span>
                </div>
              </div>
            </div>
          ) : (
            
            /* SCREEN 2: ACTIVE WHATSAPP CHAT FLOW FOR BANK JAGO (AUTHENTIC LIGHT THEME) */
            <div className="flex flex-col h-full bg-[#efeae2] relative text-[#111b21] font-sans">
              
              {/* WhatsApp Chat Room Header (Original Deep Teal Green) */}
              <div className="bg-[#008069] text-white px-3 py-2.5 flex items-center justify-between shadow-md z-10 shrink-0">
                <div className="flex items-center gap-1 min-w-0">
                  <button onClick={handleBackToHome} className="p-1 hover:bg-[#006e57] rounded-full cursor-pointer transition-colors shrink-0">
                    <ArrowLeft className="w-5.5 h-5.5 text-white animate-pulse-slow" />
                  </button>
                  
                  {/* Bank Jago Logo as Header Avatar */}
                  <div className="w-9 h-9 bg-white rounded-full flex items-center justify-center border border-[#ffaa00]/30 shrink-0 overflow-hidden ml-1 shadow-2xs">
                    <img src={currentContact.avatarUrl} alt="Bank Jago" className="w-[85%] h-[85%] object-contain" />
                  </div>
                  
                  <div className="ml-2 min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-[14.5px] truncate leading-tight block text-white shadow-xs">
                        Tanya Jago
                      </span>
                      <ShieldCheck className="w-3.5 h-3.5 text-[#25d366] fill-[#25d366]/10 shrink-0" />
                    </div>
                    <span className="text-[10px] text-emerald-100 block leading-tight font-medium mt-0.5">
                      {isEscalated ? "connected to live support" : "Tanya Jago • online"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4.5 text-emerald-100 relative">
                  <Video className="w-5 h-5 cursor-pointer hover:text-white transition-colors" />
                  <Phone className="w-4 h-4 cursor-pointer hover:text-white transition-colors" />
                  <div className="relative">
                    <MoreVertical 
                      onClick={() => setShowMenu(prev => !prev)}
                      className="w-5 h-5 cursor-pointer hover:text-white transition-colors" 
                    />
                    {showMenu && (
                      <div className="absolute right-0 top-7 bg-white text-slate-800 rounded-lg shadow-lg py-1.5 min-w-[120px] text-xs z-[200] border border-slate-200">
                        <button 
                          onClick={() => {
                            setShowMenu(false);
                            if (resetAllSessions) resetAllSessions();
                          }}
                          className="w-full text-left px-3 py-1.5 hover:bg-slate-100 font-medium cursor-pointer"
                        >
                          Reset Session
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Chat Canvas (Realistic WhatsApp Wallpaper grid multiplier) */}
              <div 
                className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3.5 relative"
                style={{
                  backgroundColor: "#efeae2",
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cg fill='%239C92AC' fill-opacity='0.08'%3E%3Cpath d='M50 50c0-5.523 4.477-10 10-10s10 4.477 10 10-4.477 10-10 10c0 5.523-4.477 10-10 10s-10-4.477-10-10 4.477-10 10-10zM10 10c0-5.523 4.477-10 10-10s10 4.477 10 10-4.477 10-10 10c0 5.523-4.477 10-10 10S0 25.523 0 20s4.477-10 10-10zm10 8c4.418 0 8-3.582 8-8s-3.582-8-8-8-8 3.582-8 8 3.582 8 8 8zm40 40c4.418 0 8-3.582 8-8s-3.582-8-8-8-8 3.582-8 8 3.582 8 8 8zm-40 40c4.418 0 8-3.582 8-8s-3.582-8-8-8-8 3.582-8 8 3.582 8 8 8z'/%3E%3C/g%3E%3C/svg%3E")`
                }}
              >
                {/* Secure Encryption Shield Indicator (Light Theme) */}
                <div className="self-center bg-[#ffe8d6]/10 text-slate-600 text-[11px] font-semibold px-3 py-1.5 rounded-lg text-center shadow-xs border border-white/60 bg-white/60 backdrop-blur-xs max-w-[85%] mb-2">
                  🔒 Messages and calls are end-to-end encrypted. No one outside of this chat can read or listen to them.
                </div>

                {/* Handover Real-Time Interactive status widget - Matches WhatsApp theme gracefully */}
                {handoverStage !== "idle" && (
                  <div className="self-center w-full max-w-[95%] bg-white/95 backdrop-blur-md rounded-xl shadow-md border-l-4 border-l-[#ffb300] border-y border-r border-slate-200 p-3 mb-2 animate-fade-in flex flex-col gap-2 relative overflow-hidden">
                    {/* Top warning line */}
                    <div className="flex items-center justify-between pb-1.5 border-b border-amber-100">
                      <div className="flex items-center gap-1.5 text-amber-600 font-extrabold text-xs">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>CCAI Handoff Monitor</span>
                      </div>
                      <span className="text-[9px] bg-amber-100 text-[#b28200] px-1.5 py-0.5 rounded-sm font-extrabold uppercase tracking-wider">
                        {handoverStage.replace(/_/g, " ")}
                      </span>
                    </div>

                    {/* Step bar progress indicator */}
                    <div className="grid grid-cols-4 gap-1 h-1.5 rounded-full overflow-hidden bg-slate-100 mt-0.5">
                      <div className={`h-full transition-colors duration-500 rounded-l ${handoverStage !== "detecting" ? "bg-[#25d366]" : "bg-amber-400 animate-pulse"}`}></div>
                      <div className={`h-full transition-colors duration-500 ${["registering_agent", "injecting_token", "live_connected"].includes(handoverStage) ? "bg-[#25d366]" : handoverStage === "escalate_trigger" ? "bg-amber-400 animate-pulse" : "bg-slate-200"}`}></div>
                      <div className={`h-full transition-colors duration-500 ${["injecting_token", "live_connected"].includes(handoverStage) ? "bg-[#25d366]" : handoverStage === "registering_agent" ? "bg-amber-400 animate-pulse" : "bg-slate-200"}`}></div>
                      <div className={`h-full transition-colors duration-500 rounded-r ${handoverStage === "live_connected" ? "bg-[#25d366]" : handoverStage === "injecting_token" ? "bg-amber-400 animate-pulse" : "bg-slate-200"}`}></div>
                    </div>

                    {/* Active handoff log status */}
                    <div className="flex items-center gap-2 mt-1">
                      <div className="bg-amber-50 p-1.5 rounded-full">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] text-slate-700 font-bold leading-normal truncate">
                          {handoverLogs[handoverLogs.length - 1] || "Orchestrating CCAI Agent Access..."}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Database Initialization status for first launch */}
                {isInitializing && (
                  <div className="self-center bg-[#fff8e1] text-[#b28200] text-xs font-semibold px-4 py-2 border border-amber-200 rounded-xl flex items-center gap-2 shadow-xs bg-white/80 backdrop-blur-xs">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#e09000]" />
                    <span>Establishing Bank Jago secure tunnel...</span>
                  </div>
                )}

                {/* Chat History Messages Bubble Threads */}
                {chatHistory.map((msg) => {
                  if (msg.sender === "system") {
                    return (
                      <div 
                        key={msg.id} 
                        className="self-center text-center bg-[#fff3cd] text-[#856404] text-[11px] font-semibold px-4 py-1.5 border border-[#ffeeba] rounded-lg max-w-[90%] shadow-2xs leading-snug"
                        id={`chat-msg-${msg.id}`}
                      >
                        {msg.text}
                      </div>
                    );
                  }

                  const isUser = msg.sender === "user";
                  return (
                    <div key={msg.id} className="flex flex-col gap-1.5 w-full">
                      <div
                        id={`chat-msg-${msg.id}`}
                        className={`max-w-[78%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed relative flex flex-col shadow-xs transition-all duration-300 ${
                          isUser
                            ? "self-end bg-[#d9fdd3] text-[#111b21] rounded-tr-none"
                            : msg.sender === "agent"
                            ? "self-start bg-[#fffdf0] text-[#111b21] rounded-tl-none border-l-4 border-l-[#ffb300]"
                            : "self-start bg-white text-[#111b21] rounded-tl-none"
                        }`}
                      >
                        {/* Live Employee Badge if Agent Sender */}
                        {msg.sender === "agent" && (
                          <div className="flex items-center gap-1.5 text-[9.5px] text-[#b28200] font-extrabold mb-1.5 uppercase tracking-wider select-none border-b border-amber-100 pb-1">
                            <User className="w-3 h-3 fill-[#ffb300]/10 shrink-0 text-[#b28200]" />
                            <span>LIVE CARE AGENT (HIZKIA)</span>
                            <span className="bg-[#ffb300] text-black px-1 rounded-sm text-[8px] tracking-wide animate-pulse-slow font-extrabold uppercase ml-1">LIVE</span>
                          </div>
                        )}

                        {/* Bot Identifier */}
                        {msg.sender === "bot" && (
                          <div className="text-[10px] text-[#008069] font-extrabold mb-1 select-none uppercase tracking-wider">
                            🤖 Tanya Jago
                          </div>
                        )}

                        {/* Message Content */}
                        <p className="whitespace-pre-wrap pr-10 text-[13.5px] leading-relaxed text-[#111b21] font-normal">{msg.text}</p>

                        {/* Timestamp & Double Checkmarks inside bubble */}
                        <div className="absolute bottom-1 right-2 flex items-center gap-1 select-none">
                          <span className="text-[9px] text-[#667781] font-medium">{msg.timestamp}</span>
                          {isUser && (
                            <CheckCheck className={`w-3.5 h-3.5 ${isEscalated ? "text-[#53bdeb]" : "text-neutral-400"}`} />
                          )}
                        </div>
                      </div>

                      {/* WhatsApp Business suggested answers style buttons stacked vertically below the bubble */}
                      {msg.sender === "bot" && msg.options && msg.options.length > 0 && !msg.optionsUsed && (
                        <div className="flex flex-col gap-1.5 w-full max-w-[78%] self-start animate-fade-in pl-1">
                          {msg.options.map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              disabled={isEscalated || isSending}
                              onClick={() => handleOptionSelect(msg.id, opt.value)}
                              className="w-full bg-white hover:bg-neutral-50 active:bg-neutral-100 border border-slate-200/80 hover:border-slate-300 py-3 px-4 rounded-xl text-center text-[13px] font-bold text-[#007aff] hover:text-[#005ec2] active:scale-[0.98] shadow-xs cursor-pointer transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
                            >
                              {opt.text}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Animated Typing Indicator */}
                {chatHistory.some(m => m.isTyping) && (
                  <div className="self-start bg-white rounded-xl rounded-tl-none px-4 py-3 text-sm leading-relaxed shadow-xs flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-[#008069] rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-[#008069] rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-[#008069] rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Input Area (Accurate original WhatsApp Light design) */}
              <form 
                onSubmit={handleSend} 
                className="p-2 bg-[#f0f2f5] flex items-center gap-1.5 z-10 border-t border-slate-200 shrink-0"
              >
                {/* Text input wrapper */}
                <div className="flex-1 bg-white rounded-full px-4.5 py-2.5 flex items-center gap-3.5 shadow-sm border border-slate-300/40">
                  <Smile className="w-[20px] h-[20px] text-slate-500 hover:text-slate-800 cursor-pointer shrink-0" />
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    disabled={isSending || isInitializing || (handoverStage !== "idle" && handoverStage !== "live_connected")}
                    placeholder={
                      isInitializing 
                        ? "Connecting secure line..." 
                        : handoverStage !== "idle" && handoverStage !== "live_connected"
                        ? "Handoff in progress..."
                        : "Type your message here..."
                    }
                    className="flex-1 bg-transparent border-none outline-none text-[13.5px] text-[#111b21] min-w-0"
                  />
                  <Paperclip className="w-[18px] h-[18px] text-slate-500 hover:text-slate-800 rotate-[45deg] cursor-pointer shrink-0" />
                </div>

                {/* Floating Round Action Button (Original WhatsApp Green) */}
                <button
                  type="submit"
                  disabled={!inputText.trim() || isSending || isInitializing || (handoverStage !== "idle" && handoverStage !== "live_connected")}
                  className={`w-11 h-11 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-md select-none outline-none ${
                    inputText.trim() && !isSending && !isInitializing
                      ? "bg-[#00a884] text-white hover:bg-[#008f72] scale-102 active:scale-95"
                      : "bg-[#25d366] text-white hover:bg-[#20ba5a] opacity-90 cursor-not-allowed"
                  }`}
                >
                  <Send className="w-4.5 h-4.5 ml-0.5" />
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Home Button Bar Handle (Original physical iPhone handle in slate grey) */}
        <div className="h-4.5 bg-neutral-900 flex justify-center items-center shrink-0 z-50">
          <div className="w-32 h-1 bg-white/40 rounded-full"></div>
        </div>
      </div>
    </div>
  );
}
