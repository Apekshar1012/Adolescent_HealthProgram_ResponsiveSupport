# Adolescent Health Program Dashboard

A small React + FastAPI prototype for monitoring aggregate outreach, counseling, and referral activity related to the project clause on pregnancy prevention and adolescent-responsive support.

## What it shows

- Outreach touchpoints and information sessions over a selected demo period
- Referral handoffs, completed referrals, and open follow-ups
- An aggregate referral pathway and program safeguards
- A responsive layout built with local [shadcn/ui](https://ui.shadcn.com/) components

All figures are fictional demonstration data. The app has no patient-level records, login, database, or clinical decision support. Replace the demo values with approved, de-identified program aggregates before using it for real program reporting.

## Requirements

- Python 3.10 or newer
- Node.js 20 or newer and npm

## Run the API

From the repository root, open a terminal and run:

```bash
cd dashboard/backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

On Windows PowerShell, activate the environment with:

```powershell
.venv\Scripts\Activate.ps1
```

The API is available at <http://localhost:8000>. Its interactive API page is at <http://localhost:8000/docs>.

## Run the React dashboard

Open a second terminal from the repository root:

```bash
cd dashboard/frontend
npm install
npm run dev
```

Open the local URL printed by Vite, usually <http://localhost:5173>. Keep the API terminal running while you use the dashboard.

## API endpoint

`GET /api/dashboard?period=30d|90d|180d` returns the aggregate metrics and chart data. The frontend uses `VITE_API_URL` if set; otherwise it calls `http://localhost:8000`.

## Put it on GitHub

If this folder is not already inside a Git repository, run these commands from the folder that contains `dashboard/`:

```bash
git init
git add dashboard
git commit -m "Add adolescent health program dashboard"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Replace the remote URL with the repository you create on GitHub. If the project is already a Git repository, use `git add dashboard` and commit/push as usual.
