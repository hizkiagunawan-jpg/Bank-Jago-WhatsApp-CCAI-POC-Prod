/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { ChatMessage, HandoverStage, ConversationState } from "./types";
import { BACKEND_URL } from "./constants";
import WhatsAppDevice from "./components/WhatsAppDevice";
import { 
  Sparkles, 
  RefreshCw, 
  Wifi, 
  Database, 
  AlertCircle,
  TrendingUp,
  HelpCircle,
  HelpCircleIcon
} from "lucide-react";

export default function App() {
  // Mode Selector: "live" utilizes the Cloud Run Gateway; "sandbox" performs local sandbox orchestration.
  const [connectionMode, setConnectionMode] = useState<"live" | "sandbox">("live");
  
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isInitializing, setIsInitializing] = useState(false);
  const [isEscalated, setIsEscalated] = useState(false);
  const [handoverStage, setHandoverStage] = useState<HandoverStage>("idle");
  const [handoverLogs, setHandoverLogs] = useState<string[]>([]);
  
  const [conversationState, setConversationState] = useState<ConversationState | null>(null);
  const isInitializingRef = useRef(false);
  const activeSessionIdRef = useRef<number>(0);

  // Format Helper for chat message timestamps
  const formatTime = () => {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Helper to add logs during real-time handoff sequence
  const addHandoffLog = (logMessage: string) => {
    setHandoverLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${logMessage}`]);
  };

  // STEP 1 & 2: CONVERSATION INITIALIZATION
  const initSession = async () => {
    if (isInitializingRef.current) {
      console.log("[initSession] Already initializing, skip duplicate trigger");
      return;
    }
    isInitializingRef.current = true;
    setIsInitializing(true);
    const sessionTime = Date.now();
    activeSessionIdRef.current = sessionTime;
    const randSuffix = () => Math.random().toString(36).substring(2, 7);
    
    setChatHistory([]);

    if (connectionMode === "live") {
      try {
        const response = await fetch(`${BACKEND_URL}/api/chat/start`, {
          method: "POST",
          headers: { "Content-Type": "application/json" }
        });

        if (activeSessionIdRef.current !== sessionTime) {
          console.log("[initSession] Discarding stale start response");
          return;
        }

        if (!response.ok) {
          throw new Error(`HTTP Session Error: status ${response.status}`);
        }

        const data = await response.json();
        if (data.success) {
          const conversationName = data.conversationName;
          const customerParticipantName = data.customerParticipantName;

          setConversationState({
            conversationName: conversationName,
            customerParticipantName: customerParticipantName
          });

          // Fetch original Dialogflow CX Agent Greeting by sending a silent "Hi" message
          console.log("[CCAI Session] Sending silent Hi to get Dialogflow CX greeting originally...");
          const greetResponse = await fetch(`${BACKEND_URL}/api/chat/message`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              participant_name: customerParticipantName,
              text: "Hi"
            })
          });

          if (activeSessionIdRef.current !== sessionTime) {
            console.log("[initSession] Discarding stale greeting response");
            return;
          }

          if (!greetResponse.ok) {
            throw new Error(`Failed to send silent greeting message: status ${greetResponse.status}`);
          }

          const greetData = await greetResponse.json();
          const welcomeMessageText = greetData.botResponseText;

          setChatHistory([
            {
              id: `bot-welcome-${sessionTime}-${randSuffix()}`,
              sender: "bot",
              text: welcomeMessageText || "🤖 Tanya Jago: Halo! Selamat datang di Bank Jago. Ada yang bisa saya bantu hari ini? 🏦",
              timestamp: formatTime()
            }
          ]);
        } else {
          throw new Error("Invalid payload format received from starter API.");
        }
      } catch (error: any) {
        console.error("Gateway Connection Error:", error);
        if (activeSessionIdRef.current === sessionTime) {
          setChatHistory([
            {
              id: `sys-fail-${sessionTime}-${randSuffix()}`,
              sender: "system",
              text: `⚠️ Gateway Fault: ${error.message}. Auto-switching to Offline Sandbox to preserve experience.`,
              timestamp: formatTime()
            }
          ]);
          setConnectionMode("sandbox");
        }
      } finally {
        if (activeSessionIdRef.current === sessionTime) {
          isInitializingRef.current = false;
          setIsInitializing(false);
        }
      }
    } else {
      // Offline local simulation mode
      setTimeout(() => {
        if (activeSessionIdRef.current !== sessionTime) {
          console.log("[initSession] Discarding stale sandbox execution");
          return;
        }
        const mockConv = `projects/ph-poc-465208/locations/asia-southeast2/conversations/sim-${Math.random().toString(36).substring(2, 10)}`;
        setConversationState({
          conversationName: mockConv,
          customerParticipantName: `${mockConv}/participants/user-end`
        });

        setChatHistory([
          {
            id: `bot-welcome-sand-${sessionTime}-${randSuffix()}`,
            sender: "bot",
            text: "🤖 Tanya Jago: Halo! Selamat datang di Bank Jago. Saya Tanya Jago, asisten virtual Anda. Silakan tanyakan hal-hal seputar Pocket Jago (Kantong), Suku Bunga Tabungan, atau coba ketik 'hubungkan ke agen' untuk menguji eskalasi! 📞",
            timestamp: formatTime()
          }
        ]);
        isInitializingRef.current = false;
        setIsInitializing(false);
      }, 600);
    }
  };

  // Automatically load session on first init if we change connection mode
  useEffect(() => {
    initSession();
  }, [connectionMode]);

  // ─── 🟢 FINAL PRODUCTION LISTENER REPAIR (ELIMINATES STALE REACT CLOSURES) ───
  // Instantiates a permanent tracking set inside our mutable ref pointer cache
  const trackedAgentMsgIdsRef = useRef<Set<string>>(new Set());

  // ─── 🟢 RESILIENT TELEMETRY SYNC LOOP ───
  useEffect(() => {
    if (connectionMode !== "live" || !conversationState?.conversationName) {
      return;
    }

    let isMounted = true;
    // Clear old tracking caches on initial component instantiation setups
    trackedAgentMsgIdsRef.current.clear();
    console.log("🟢 WhatsApp UI Sync active. Scanning memory tracking ledgers...");

    const liveAgentSyncInterval = setInterval(async () => {
      try {
        const response = await fetch(`${BACKEND_URL}/api/chat/history?conversation_name=${encodeURIComponent(conversationState.conversationName)}`);
        if (!response.ok) return;

        const data = await response.json();
        const serverHistory = data.messages || [];

        if (isMounted && Array.isArray(serverHistory) && serverHistory.length > 0) {
          const agentMessages = serverHistory.filter((m: any) => 
            m.sender === "agent" || 
            m.role === "HUMAN_AGENT" || 
            (m.participant_name && m.participant_name.includes("agent"))
          );

          if (agentMessages.length > 0) {
            let freshIncomingAgentTurns: ChatMessage[] = [];

            agentMessages.forEach((am: any, index: number) => {
              // Extract message content safely across all possible schema layouts
              const messageTextValue = am.text || am.content || am.message || "";
              if (!messageTextValue.trim()) return; // Safely check for non-empty text

              const universalMsgUniqueKey = am.id || `agent_msg_${index}_${conversationState.conversationName}`;
              
              // 🛡️ SAFELY CHECK MUTABLE REF: Bypasses state closures completely!
              if (!trackedAgentMsgIdsRef.current.has(universalMsgUniqueKey)) {
                trackedAgentMsgIdsRef.current.add(universalMsgUniqueKey);
                
                freshIncomingAgentTurns.push({
                  id: `live-agent-bubble-${universalMsgUniqueKey}`,
                  sender: "bot", // Forces bubble alignment on the left column chassis
                  text: messageTextValue, // Safely reads the text content parameter
                  timestamp: am.timestamp || formatTime()
                });
              }
            });

            // If new human agent turns are found, patch them into the view state
            if (freshIncomingAgentTurns.length > 0) {
              console.log(`✍️ Hydrating user chat layout with ${freshIncomingAgentTurns.length} fresh human entries.`);
              setChatHistory(prevHistory => [...prevHistory, ...freshIncomingAgentTurns]);
              setIsEscalated(true);
            }
          }
        }
      } catch (err) {
        console.warn("Real-time telemetry link synchronization dropped: ", err);
      }
    }, 2000); // Scans every 2 seconds for a responsive real-time chat experience

    return () => {
      isMounted = false;
      clearInterval(liveAgentSyncInterval);
    };
  }, [connectionMode, conversationState?.conversationName]);

  // STEP 3: SEND CUSTOMER MESSAGE TO BOT OR HUMAN AGENT
  const onCustomerSendMessage = async (text: string) => {
    const userMsgId = `cus-${Date.now()}`;
    const newMsg: ChatMessage = {
      id: userMsgId,
      sender: "user",
      text: text,
      timestamp: formatTime(),
      status: "delivered"
    };

    setChatHistory(prev => [...prev, newMsg]);

    // Show temporary typing indicator on bot (only when not escalated)
    if (!isEscalated) {
      setTimeout(() => {
        setChatHistory(prev => {
          if (prev.some(m => m.id === "typing-indicator")) return prev;
          return [
            ...prev,
            {
              id: "typing-indicator",
              sender: "bot",
              text: "",
              timestamp: formatTime(),
              isTyping: true
            }
          ];
        });
      }, 200);
    }

    if (connectionMode === "live" && conversationState) {
      try {
        const response = await fetch(`${BACKEND_URL}/api/chat/message`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            participant_name: conversationState.customerParticipantName,
            text: text
          })
        });

        if (!response.ok) throw new Error("Failed to send message to Google NLU Gateway");

        const data = await response.json();
        
        // Remove typing indicator & update message read checkmarks
        setChatHistory(prev => prev.filter(m => !m.isTyping).map(m => 
          m.id === userMsgId ? { ...m, status: "read" } : m
        ));

        // 🟢 FIXED EVALUATION GATE: Check data.success to avoid executing bot actions during active handoffs
        if (!isEscalated && !data.agentResponseText && data.botResponseText) {
          // Inject bot response
          setChatHistory(prev => [
            ...prev,
            {
              id: `bot-${Date.now()}`,
              sender: "bot",
              text: data.botResponseText,
              timestamp: formatTime()
            }
          ]);

          // Evaluate Handover triggers inside Dialogflow raw fulfillment payload
          checkEscalationTrigger(data.rawGooglePayload);
        }

      } catch (error: any) {
        console.error(error);
        setChatHistory(prev => prev.filter(m => !m.isTyping));
        if (!isEscalated) {
          setChatHistory(prev => [
            ...prev,
            {
              id: `sys-err-${Date.now()}`,
              sender: "system",
              text: `⚠️ Messaging Error: ${error.message}. Mocking response instead.`,
              timestamp: formatTime()
            }
          ]);
          triggerMockBotReply(text, userMsgId);
        } else {
          setChatHistory(prev => prev.map(m => 
            m.id === userMsgId ? { ...m, status: "read" } : m
          ));
        }
      }
    } else {
      if (isEscalated) {
        // In local/sandbox escalated mode, simply mark message as read after a short delay
        setTimeout(() => {
          setChatHistory(prev => prev.filter(m => !m.isTyping));
          setChatHistory(prev => prev.map(m => 
            m.id === userMsgId ? { ...m, status: "read" } : m
          ));
        }, 800);
      } else {
        triggerMockBotReply(text, userMsgId);
      }
    }
  };

  const triggerMockBotReply = (text: string, userMsgId: string) => {
    // Sandbox mode messaging
    setTimeout(() => {
      setChatHistory(prev => prev.filter(m => !m.isTyping).map(m => 
        m.id === userMsgId ? { ...m, status: "read" } : m
      ));

      let replyText = "";
      let triggersHandoff = false;

      const cleanText = text.toLowerCase();
      if (cleanText.includes("kantong") || cleanText.includes("pocket")) {
        replyText = "Kantong Jago (Pocket) adalah fitur unggulan Bank Jago untuk mengalokasikan pos dana tabungan, investasi, atau jajan harian secara rapi. Apakah Kakak mau saya pandu memisahkan Kantong Tabungan?";
      } else if (cleanText.includes("bunga") || cleanText.includes("bunga tabungan") || cleanText.includes("interest")) {
        replyText = "Bank Jago menawarkan suku bunga harian kompetitif hingga mencapai 3.75% per tahun untuk Kantong Tabungan standar, dan opsi suku bunga hingga 5.00% per tahun untuk Kantong Terkunci tanpa biaya admin bulanan!";
      } else if (
        cleanText.includes("agen") || 
        cleanText.includes("manusia") || 
        cleanText.includes("human") || 
        cleanText.includes("orang") || 
        cleanText.includes("support") || 
        cleanText.includes("eskalasi") || 
        cleanText.includes("help") || 
        cleanText.includes("bantuan") ||
        cleanText.includes("hubungkan")
      ) {
        replyText = "Baik Kak, saya mengerti Anda memerlukan bantuan specialist CS Bank Jago. Saya akan mengalihkan obrolan WhatsApp ini langsung ke Live Customer Desk sekarang... Mohon tunggu sebentar.";
        triggersHandoff = true;
      } else {
        replyText = `Pertanyaan Kakak tentang "${text}" telah saya catat. Kakak bisa tanyakan informasi tentang 'Suku Bunga', 'Kantong Tabungan', atau mengetik kata kunci 'Hubungkan ke agen' untuk langsung chat dengan Customer Service manusia secara live!`;
      }

      setChatHistory(prev => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: replyText,
          timestamp: formatTime()
        }
      ]);

      if (triggersHandoff) {
        setTimeout(() => {
          initiateHandoffSequence();
        }, 1200);
      }
    }, 1200);
  };

  // STEP 4: ORCHESTRATE LIVE AGENT HANDOFF SEQUENCE WITH REAL-TIME FEEDBACK
  const checkEscalationTrigger = (rawPayload: any) => {
    if (!rawPayload || isEscalated) return;
    const hasHandoffSignal = JSON.stringify(rawPayload).includes("liveAgentHandoff");
    if (hasHandoffSignal) {
      initiateHandoffSequence();
    }
  };

  const initiateHandoffSequence = async () => {
    setHandoverStage("detecting");
    setHandoverLogs([]);
    addHandoffLog("CCAI Gateway: intercepted 'liveAgentHandoff' event in Dialogflow fulfillment!");
    
    setTimeout(async () => {
      setHandoverStage("escalate_trigger");
      addHandoffLog("CCAI Gateway: Registering live user queue in Cloud Run handback tunnel...");

      if (connectionMode === "live" && conversationState) {
        try {
          const res = await fetch(`${BACKEND_URL}/api/chat/escalate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              conversation_name: conversationState.conversationName
            })
          });

          if (!res.ok) throw new Error("Escalation failed on Cloud Run registration logic.");

          const data = await res.json();
          if (data.success) {
            setHandoverStage("registering_agent");
            addHandoffLog(`CCAI Gateway: Live agent profile synced: ${data.agentParticipantName}`);
            
            setTimeout(() => {
              setHandoverStage("injecting_token");
              addHandoffLog("CCAI Gateway: Handover complete. Active LiveAgent Token synchronized.");
              
              setConversationState({
                ...conversationState,
                agentParticipantName: data.agentParticipantName,
                agentAssistAccessToken: data.agentAssistAccessToken
              });

              setTimeout(() => {
                setHandoverStage("live_connected");
                addHandoffLog("CCAI Gateway: Secure human chat tunnel established beautifully!");
                setIsEscalated(true);
                setHandoverStage("idle");

                setChatHistory(prev => [
                  ...prev,
                  {
                    id: `sys-handoff-success`,
                    sender: "system",
                    text: "🤝 Secure Handover Complete: Obrolan dialihkan ke Live Agent Specialist Jago Care.",
                    timestamp: formatTime()
                  }
                ]);
              }, 1200);
            }, 1000);
          } else {
            throw new Error("Escalation payload contained validation issues.");
          }
        } catch (err: any) {
          console.error(err);
          addHandoffLog(`🚨 Gateway Error: ${err.message}. Overriding to local simulator.`);
          runLocalHandoverFallback();
        }
      } else {
        runLocalHandoverFallback();
      }
    }, 1200);
  };

  const runLocalHandoverFallback = () => {
    setHandoverStage("registering_agent");
    setTimeout(() => {
      addHandoffLog("CCAI Sandbox: Spawning secure local human agent state.");
      
      setTimeout(() => {
        setHandoverStage("injecting_token");
        addHandoffLog("CCAI Sandbox: Handback complete. Redirecting session keys.");
        
        const mockConv = conversationState?.conversationName || "projects/ph-poc-465208/locations/asia-southeast2/conversations/sim-1234";
        setConversationState({
          conversationName: mockConv,
          customerParticipantName: `${mockConv}/participants/user-end`,
          agentParticipantName: `${mockConv}/participants/agent-jago-human`,
          agentAssistAccessToken: "ya29.GlzuBtepND-mockJWTProof-0218Z27vS_2615462_ph_poc"
        });

        setTimeout(() => {
          setHandoverStage("live_connected");
          addHandoffLog("CCAI Sandbox: Redirection tunnel synchronized!");
          setIsEscalated(true);
          setHandoverStage("idle");

          setChatHistory(prev => [
            ...prev,
            {
              id: `sys-handoff-success`,
              sender: "system",
              text: "🤝 Secure Handover Complete: Obrolan telah tersambung langsung ke Jago Care Live Specialist.",
              timestamp: formatTime()
            }
          ]);
        }, 1200);
      }, 1000);
    }, 1000);
  };

  const resetAllSessions = () => {
    isInitializingRef.current = false;
    setIsEscalated(false);
    setHandoverStage("idle");
    setHandoverLogs([]);
    setConversationState(null);
    initSession();
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6] flex flex-col items-center justify-center p-4 md:p-8" style={{ color: "#111b21" }}>
      <main className="w-full flex flex-col items-center">
        <div className="relative animate-fade-in">
          <div className="absolute -inset-4 bg-gradient-to-tr from-[#25d366]/5 to-[#ffaa00]/5 rounded-[64px] blur-xl pointer-events-none"></div>
          <WhatsAppDevice 
            chatHistory={chatHistory}
            setChatHistory={setChatHistory}
            isEscalated={isEscalated}
            setIsEscalated={setIsEscalated}
            handoverStage={handoverStage}
            setHandoverStage={setHandoverStage}
            handoverLogs={handoverLogs}
            setHandoverLogs={setHandoverLogs}
            conversationState={conversationState}
            setConversationState={setConversationState}
            onCustomerSendMessage={onCustomerSendMessage}
            isInitializing={isInitializing}
            initSession={initSession}
            resetAllSessions={resetAllSessions}
          />
        </div>
      </main>
    </div>
  );
}
