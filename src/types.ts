/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Contact {
  id: string;
  name: string;
  avatarUrl?: string;
  subtitle: string;
  timestamp: string;
  unreadCount?: number;
  isPinned?: boolean;
  isVerified?: boolean;
  status?: string;
}

export type MessageSender = "user" | "bot" | "agent" | "system";

export interface ChatMessage {
  id: string;
  sender: MessageSender;
  text: string;
  timestamp: string; // e.g., "12:35 PM"
  status?: "sent" | "delivered" | "read";
  isTyping?: boolean;
  payload?: any; // To debug raw Dialogflow CX payloads
}

export interface ConversationState {
  conversationName: string;
  customerParticipantName: string;
  agentParticipantName?: string;
  agentAssistAccessToken?: string;
}

export type HandoverStage =
  | "idle"
  | "detecting"
  | "escalate_trigger"
  | "registering_agent"
  | "injecting_token"
  | "live_connected";

export interface SmartSuggestion {
  text: string;
  category: "reply" | "action" | "faq";
  actionId?: string;
}
