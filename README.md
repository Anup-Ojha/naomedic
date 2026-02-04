# Nao Medical - Technical Documentation & System Overview 🏥✨

## 🏥 Overview
Nao Medical is a high-performance clinical communication platform designed to bridge the language gap between doctors and patients. It leverages real-time synchronization, OpenAI Whisper for transcription, and GPT-4o-mini for precise medical translation and summarization.

---

## 🔑 Test Credentials (Pre-configured)
To test the dual-perspective flow (Doctor/Patient), you can use these accounts:

### Account 1 (Doctor/User)
- **Email:** `anup2001ojha@gmail.com`
- **Password:** `Abc@12345`

### Account 2 (Patient/User)
- **Email:** `anup29301@gmail.com`
- **Password:** `Abc@12345`

*Note: New users can register as either a **Doctor** or a **Patient** directly from the landing page.*

---

## 🚀 Getting Started

### 1. Repository Setup
```bash
git clone <repository-url>
cd nao-medical
npm install
```

### 2. Environment Configuration
Create a `.env.local` file in the root directory:
```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# AI Configuration (OpenAI)
OPENAI_API_KEY=your_openai_api_key
```

### 3. Database Setup
Run the SQL schema in your Supabase SQL Editor to initialize the `profiles`, `conversations`, `messages`, and `summaries` tables. Ensure the `profiles` table includes a `password` column for the simple-auth layer.

---

## 🔄 Application Flow & User Roles

### Registration & Roles
Users can register as:
- **Doctor:** Clinical professionals who can initiate consultations and view patient medical histories.
- **Patient:** Individuals who can consult with doctors and receive AI-translated care instructions.

### Detailed System Details
All interaction details, including original transcripts, translations, and raw audio files, are stored securely and can be viewed in the chat interface:
- **Translation:** Instant Devanagari (Hindi) and Spanish translations.
- **Transcripts:** Real-time text generation from voice notes.
- **Summaries:** Professional medical summaries available at the click of a button.

---

## 🗄️ Database Architecture (Supabase/Postgres)

- **`profiles`**: Stores user identity, role, and preferred language.
- **`conversations`**: Links doctors and patients.
- **`messages`**: Ledger of interactions, storing `original_text`, `translated_text`, and `audio_url`.
- **`summaries`**: Stores cached AI-generated diagnostic highlights and summaries.

---

## 🧠 Core Technical Workflows

### 1. The "No-Refresh" Real-Time Loop
- **Broadcast:** Instant message delivery to active glassmorphism UI (<100ms).
- **Postgres Listener:** Ensures 100% data persistence and historical consistency.

### 2. Voice Processing (OpenAI Whisper)
1. **Recording:** Captured via browser MediaRecorder API.
2. **Server-Side AI:** Sent to `/api/transcribe` which leverages OpenAI's Whisper model.
3. **Instant View:** Transcription is rendered immediately for the sender and recipient.

### 3. Context-Aware AI Summarization (GPT-4o-mini)
Our **Summary Engine** is "UI-First":
1. It captures the *live state* of the conversation from the client interface.
2. It generates a diagnostic paragraph and structured highlights (Symptoms, Medications, etc.) without requiring a database refresh.

---

## 📜 Development Standards
- **Aesthetics:** "Celestial Deep Navy" premium theme with glassmorphism and nebula glows.
- **Security:** Pure HTTP-only sessions and RLS-ready PostgreSQL schema.
- **Fit-to-Screen:** Optimized 100% viewport-height dashboard for clinical focus.

---
*Developed for Nao Medical - Bridging frontiers in healthcare.*
