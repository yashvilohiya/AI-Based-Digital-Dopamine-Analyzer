# 🧠 Digital Dopamine Analyzer

> **Understand how your screen habits affect your brain's reward system.**
> Get a personalized AI-powered dopamine score in 60 seconds.

![Made with React](https://img.shields.io/badge/Made%20with-React-61DAFB?style=for-the-badge&logo=react)
![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?style=for-the-badge&logo=vite)
![Python](https://img.shields.io/badge/Python-3.9+-3776AB?style=for-the-badge&logo=python)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?style=for-the-badge&logo=fastapi)
![scikit-learn](https://img.shields.io/badge/scikit--learn-ML-F7931E?style=for-the-badge&logo=scikit-learn)

---

## 💡 What Is This?

The **Digital Dopamine Analyzer** is a full-stack AI web application that analyzes a user's digital behavior through a short 6-question questionnaire and predicts their **dopamine usage level** — Healthy, Moderate, or High.

Most screen time tools just show you raw numbers. This tool goes further — it maps your behavior to real **web analytics metrics** (Session Duration, Scroll Depth, CTR, Pages per Session) and uses a weighted AI scoring model to tell you *what those numbers mean* for your brain's reward system.

---

## ✨ Features

- 🎯 **6-question adaptive questionnaire** — sliders, multi-select chips, single-select cards
- 🤖 **AI dopamine scoring engine** — weighted algorithm using web analytics concepts
- 📊 **Animated results dashboard** — SVG score ring, pie chart, bar chart
- 💬 **Personalized AI insights** — 7 behavioral pattern detectors
- ✅ **Actionable recommendations** — 5 tailored tips per user
- ⚡ **Demo mode** — pre-fills realistic answers with one click
- 🌙 **Dark mode UI** — purple/pink/blue gradient theme throughout
- 📱 **Fully responsive** — works on mobile, tablet, and desktop
- 🐍 **Python backend** — FastAPI + scikit-learn Logistic Regression model

---

## 🧮 How The Scoring Works

The dopamine score (0–100) is computed from a weighted combination of derived web analytics metrics:

| Input | Derived Metric | Weight |
|---|---|---|
| Daily screen time | Raw hours | 25% |
| Scroll frequency | Scroll Depth % | 20% |
| Session duration | Avg Session Duration | 15% |
| App type used | Estimated CTR % | 10% |
| Short-form usage | Pages per Session | 10% |
| Content type | Content Type Score | 10% |
| Usage purpose | Purpose Score | 10% |

**Score Categories:**
- 🟢 `0 – 30` → **Healthy** — minimal dopamine dependency
- 🟡 `30 – 70` → **Moderate** — some patterns worth monitoring
- 🔴 `70 – 100` → **High** — strong dependency signals detected

---

## 📊 Web Analytics Concepts Used

| Metric | Definition | How It's Derived |
|---|---|---|
| **Session Duration** | Avg time per session | Direct slider input (minutes) |
| **Scroll Depth** | % of content scrolled | Mapped from frequency: Never=20%, Sometimes=55%, Often=90% |
| **CTR** | Click-through rate | Estimated by app category (Social=8.5%, Shopping=5.2%, Other=2.1%) |
| **Pages/Session** | Content pieces per visit | Mapped from short-form: Low=1.2, Medium=3.5, High=8.2 |

These are the same metrics platforms like Meta and TikTok optimize internally to maximize engagement — repurposed here to measure and flag unhealthy engagement patterns.

---

## 🤖 AI Architecture

The project uses AI at three levels:

**1. Weighted Scoring Model (Frontend)**
A hand-crafted mathematical model where each behavioral feature contributes proportionally to the final score. Equivalent to a simplified linear classifier.

**2. Logistic Regression Classifier (Backend)**
A scikit-learn pipeline trained on 5,000 synthetic data points that classifies users into Healthy / Moderate / High categories.

**3. Rule-Based Expert System (Insights)**
7 conditional insight rules fire based on detected behavioral patterns, generating personalized observations for each user.

---

## 🗂 Project Structure

```
dopamine-app/
├── index.html                        # HTML entry point
├── package.json                      # Frontend dependencies
├── vite.config.js                    # Vite configuration
├── src/
│   ├── main.jsx                      # React entry point
│   ├── App.jsx                       # Root component
│   ├── index.css                     # Global styles (intentionally minimal)
│   └── DigitalDopamineAnalyzer.jsx   # Main application (all pages + logic)
└── backend/
    ├── backend_app.py                # FastAPI server
    └── model_train.py                # scikit-learn model training script
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org) v18 or higher
- [Python](https://python.org) 3.9 or higher

---

### Frontend Setup

```bash
# 1. Clone the repository
git clone https://github.com/your-username/dopamine-analyzer.git
cd dopamine-analyzer

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open **http://localhost:5173** in your browser. The app is fully functional without the backend.

---

### Backend Setup (Optional)

```bash
# 1. Navigate to backend folder
cd backend

# 2. Install Python dependencies
pip install fastapi uvicorn scikit-learn pandas numpy pydantic

# 3. Train the ML model
python model_train.py

# 4. Start the API server
uvicorn backend_app:app --reload --port 8000
```

API runs at **http://localhost:8000**

Interactive API docs at **http://localhost:8000/docs**

---

### Build for Production

```bash
npm run build
```

Output goes to the `dist/` folder, ready to deploy on Vercel, Netlify, or any static host.

---

## 🔌 API Reference

### `POST /analyze`

**Request Body:**
```json
{
  "screen_time": 7.5,
  "apps": ["social", "gaming"],
  "scroll_freq": 2,
  "short_form": 2,
  "session_duration": 45,
  "purpose": 2
}
```

**Response:**
```json
{
  "score": 78,
  "category": "High",
  "analytics": {
    "session_duration": 45,
    "scroll_depth": 90,
    "ctr": 8.5,
    "pages_per_session": 8.2
  },
  "insights": [...],
  "recommendations": [...]
}
```

---

## 🧪 Dataset

This project uses **synthetically generated data** for the ML model. No real user data was collected.

The 5,000 training samples are programmatically generated using NumPy with realistic probability distributions. This is a standard and accepted technique in ML when real labeled data is unavailable or privacy-sensitive.

Future versions would replace synthetic data with real anonymized user responses to improve model accuracy.

---

## 🔮 Future Scope

- [ ] Integrate with Apple Screen Time API / Android Digital Wellbeing API for automatic data collection
- [ ] Weekly score tracking with trend graphs
- [ ] Firebase authentication and persistent user profiles
- [ ] Browser extension for passive real-time tracking
- [ ] Community comparison — "Your score vs. people your age"
- [ ] Wearable integration (Apple Watch, Fitbit) to correlate with physiological signals
- [ ] Export personalized PDF wellness report

---

## 🎯 Target Audience

- **Students & Young Professionals (18–30)** — primary audience experiencing attention and productivity issues
- **Teenagers (13–17)** — via parents using the tool for awareness
- **Corporate HR Teams** — for employee digital wellness programs
- **Researchers** — as a lightweight behavioral self-reporting instrument

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend Framework | React 18 |
| Build Tool | Vite 5 |
| Charts | Recharts |
| Styling | CSS-in-JS (inline + injected global styles) |
| Fonts | Google Fonts — Syne + DM Sans |
| Backend | FastAPI (Python) |
| ML Model | scikit-learn Logistic Regression |
| Data Generation | NumPy + Pandas |

---

## 📄 License

MIT License — free to use, modify, and distribute.

---

> *"We repurposed the same engagement metrics that platforms use to retain users — and turned them into a tool that empowers users to understand and reduce that retention."*
