# 🔍 GitExplorer

A modern, interactive GitHub repository explorer built with **React + Vite**. Search, filter, analyze, and bookmark trending GitHub repositories — all in one sleek dark-themed dashboard.

🌐 **Live Demo:** [github-explorer-pankaj.vercel.app](https://github-explorer-pankaj.vercel.app)

## Screenshot
<img width="1919" height="1031" alt="image" src="https://github.com/user-attachments/assets/d8c68053-4d9b-4577-acc8-6fa896ebfcb7" />


---

## ✨ Features

- 🔍 **Search Repositories** — Search any topic, language, or keyword using the GitHub REST API
- 🗂️ **Filter by Language** — Filter by JavaScript, Python, TypeScript, Go, Rust, and more
- 📊 **Sort Options** — Sort by Stars, Forks, or Last Updated
- 🏷️ **Topic Tag Filters** — One-click filters for machine-learning, web, cli, api, devops, security
- 📈 **Analytics Dashboard** — Bar & pie charts showing stars, forks, and language distribution
- 🔖 **Bookmarks** — Save your favorite repos and access them anytime
- 📝 **Notes** — Add personal notes to any repository
- 📄 **Pagination** — Navigate through thousands of results
- 🔐 **Secure Token** — GitHub token stored safely via environment variables

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React + Vite | Frontend framework |
| GitHub REST API | Repository data |
| Recharts | Bar & Pie charts |
| Lucide React | Icons |
| Vercel | Deployment |

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/pankajtakmoge2110/github-explorer.git
cd github-explorer
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
Create a `.env` file in the root folder:
```
VITE_GITHUB_TOKEN=your_github_token_here
```
> Get your free token at: GitHub → Settings → Developer Settings → Personal Access Tokens
> No scopes needed — public data only!

### 4. Run the app
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173)

---

## 🔑 GitHub Token

| Without Token | With Token |
|---|---|
| 60 requests/hour | 5,000 requests/hour |
| May hit rate limits | Smooth experience |

---

## 📦 Build for Production
```bash
npm run build
```

---

## 🌐 Deploy to Vercel
1. Push code to GitHub
2. Go to vercel.com → Import your repo
3. Add `VITE_GITHUB_TOKEN` in Environment Variables
4. Click **Deploy** ✅

---


