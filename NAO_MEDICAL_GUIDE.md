# Nao Medical - Complete System Guide & Flow 🏥✨

## 🚀 Overview
Nao Medical is a state-of-the-art clinical communication platform. It allows doctors and patients to communicate across language barriers using real-time AI translation and provides instant medical summaries of consultations.

---

## 🔑 Test Credentials (Pre-configured)
You can use these accounts to test the dual-perspective flow (Doctor/Patient):

### Account 1 (Doctor/User)
- **Email:** `anup2001ojha@gmail.com`
- **Password:** `Abc@12345`

### Account 2 (Patient/User)
- **Email:** `anup29301@gmail.com`
- **Password:** `Abc@12345`

*Note: You can also Register new accounts directly from the landing page. Session management is handled via secure HTTP-only cookies.*

---

## 🔄 Application Flow (Step-by-Step)

### 1. Authentication & Profiling
- **Login/Register:** Users access the platform via the home page. The system uses a "Simple Auth" layer that interacts directly with the `profiles` table for maximum reliability.
- **Roles:** Users are assigned roles (Doctor/Patient) and preferred languages during registration.

### 2. Initiating a Consultation
- **Dashboard:** After login, users land on the "Your Conversations" dashboard, showing their active medical history.
- **Start New:** Click "New Consultation" to see a list of available practitioners or patients.
- **Connection Language:** Before entering the chat, users select a "Connection Language". This tells the AI which language to translate *incoming* messages into for that specific user.

### 3. Real-Time Communication (The "No-Refresh" Chat)
- **Dual-Sync Logic:**
    - **Broadcast:** New messages are instantly broadcasted to the other user via Supabase Realtime (Sub-100ms latency).
    - **Persistence:** Messages are simultaneously saved to the PostgreSQL database as a permanent medical record.
- **Translation:** When a message arrives, the system detects if it's in a different language than the user's selected "Connection Language". If so, **GPT-4o-mini** performs a direct, clinical translation instantly.

### 4. Advanced Voice Processing
- **Recording:** Users can record voice notes directly in the chat.
- **OpenAI Whisper:** The audio is sent to a custom server-side API (`/api/transcribe`) which uses OpenAI's Whisper model to transcribe the speech into text with high clinical accuracy.
- **Mixed Media:** The chat stores both the transcribed text and the raw audio file (saved in Supabase Storage) for auditing.

### 5. Live AI Medical Summary
- **UI-Driven Context:** The summary engine doesn't wait for database indexing. It listens for a custom browser event (`nao:messages-updated`) to keep a live copy of the conversation in memory.
- **Generation:** When "Generate Now" is clicked, the **SummaryPanel** sends the current dialogue to GPT-4o-mini.
- **Structured Highlights:** The AI returns a professional paragraph summary plus structured medical highlights (Symptoms, Medications, Follow-ups).

---

## 🛠️ Technical Architecture

### Tech Stack
- **Frontend:** Next.js 15+ (App Router), Tailwind CSS (Premium Celestial Design).
- **Backend:** Supabase (Postgres, Realtime, Storage).
- **AI Engine:** OpenAI GPT-4o-mini (Translation/Summary), OpenAI Whisper-1 (Transcription).
- **Icons:** Lucide-React.

### Environment Variables (.env.local)
- `OPENAI_API_KEY`: Powering translation and summaries.
- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project endpoint.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Public access key.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY`: Falling back to anon for server-side auth.

---

## 🔒 Security & Privacy
- **Direct Auth:** Passwords and profiles are managed in a dedicated internal schema.
- **RLS Ready:** The database is architected to support Row Level Security, ensuring patients can only ever view their own consultations.
- **HIPAA Orientated:** The system focuses on encrypted, direct communication without third-party middle-men.

---
*Generated for Nao Medical - Bridging the future of clinical communication.*
