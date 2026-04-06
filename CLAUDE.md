AI Content Generator for Educators (Project Name)
Project Overview
This platform is a specialized AI-driven suite designed for teachers and educators. The goal is to simplify the creation of high-quality educational visuals (infographics, images) and introductory videos for classroom use.

Key Features
AI Visuals: Generate infographics and diagrams for PPTs and digital content.

AI Video: Create short chapter introductions or concept explainers.

Community Library: Reviewed user-generated content is added to a public library, allowing educators to share resources globally.

Teacher Analytics: Tracks topics, chapters, and grade levels to understand educational trends and content needs.

Zero-Cost Focus: Built primarily using free-tier APIs to ensure the tool remains accessible.

🛠 Tech Stack (Placeholders)
Frontend: React.js / Next.js (for SEO and fast rendering).

Authentication: Google OAuth 2.0 (via Firebase Auth or NextAuth.js).

Backend: Node.js with Express / Python (FastAPI).

Database: MongoDB or PostgreSQL (to store user profiles, metadata, and content links).

Storage: Cloudinary or AWS S3 (Free Tier) for hosting generated images/videos.

AI APIs: * Images: Hugging Face Inference API (Stable Diffusion) / Pollinations.ai.

Video: Pika Labs API / HeyGen (Trial) / Remotion (for programmatic video).

Text/Logic: Google Gemini API / OpenAI (Free Tier).
Development Notes
Working Directory: /src for frontend/backend logic; /public for static assets.

Platform: Web-based (Responsive for Desktop and Tablet use).

Admin Review Flow: All generated content is flagged as pending in the database. An admin dashboard allows for manual review before pushing content to the Public Library.

Data Collection: Every generation request must include class_level, subject, and topic schema fields.
Commands Section
Setup
Bash
# Clone the repository
git clone https://github.com/your-username/project-repo.git

# Install dependencies
npm install
Development
Bash
# Run the local development server
npm run dev
Build & Test
Bash
# Build for production
npm run build

# Run unit tests for API integration
npm test
General Guidelines for Filing Information
When updating this documentation or adding new features, please follow these standards:

API Documentation: Always document the "Free Tier" limits of any new API added (e.g., "Hugging Face: 30,000 chars/mo").

Privacy First: Since we are collecting teacher/classroom data, ensure no PII (Personally Identifiable Information) of students is stored—only the teacher's login and the content topics.

Content Tagging: Every piece of content added to the library should follow a strict tagging convention: [Subject]_[Grade]_[Topic].

Backend Reviews: Use a "Quality Score" system for the library. Only content with high-resolution and accurate educational context should be toggled to public: true.

Suggested Free APIs to Research:
Infographics: Use D3.js or Mermaid.js combined with LLMs to generate code-based diagrams (this is 100% free and sharper than AI images).

Images: Pollinations.ai offers a totally free, no-key-required image generation URL structure.

Video: Shutterstock/Pexels API (Free) to pull stock footage, then overlaying AI-generated voiceovers using Edge-TTS (Free)
on backend, all the frontend generated content should be shown, and once approved by admin it should be added to the public library
