# BriefReady

**Turn informal client requests into clear, actionable project briefs.**

BriefReady is an AI-powered project requirements analysis platform. It
helps developers and small teams understand what a client is asking for
before development begins.

Instead of turning vague requests directly into tasks, BriefReady
separates confirmed requirements from unclear details, identifies
missing information and prepares clarification questions and a
structured project brief.

## Features

-   **Requirement analysis** --- extracts confirmed and unclear
    requirements from a client's original request.
-   **Source evidence** --- links each extracted requirement to
    supporting text from the original request.
-   **Missing information** --- highlights details that should be
    confirmed before development.
-   **Clarification questions** --- generates questions with priority
    levels and reasons.
-   **Structured project brief** --- organises the objective, target
    users, scope, assumptions, constraints and success criteria.
-   **Deliverables checklist** --- suggests practical project
    deliverables.
-   **PDF export** --- uses the browser's print dialog to save an
    analysis as a PDF.
-   **Help and feedback** --- provides product guidance, contribution
    information and a feedback form.
-   **Developer information** --- a short introduction to the developer.

## How it works

1.  Paste an informal project request into the analysis page.
2.  BriefReady sends the request to the FastAPI backend.
3.  The backend uses the Gemini API to produce a structured analysis.
4.  The response is validated against Pydantic models.
5.  BriefReady displays the results so you can review requirements,
    gaps, questions, the brief and deliverables.

BriefReady is designed to avoid presenting assumptions as confirmed
requirements. Evidence is checked against the submitted request before
it is returned.

## Tech stack

### Frontend

-   Next.js
-   React
-   TypeScript
-   Tailwind CSS

### Backend

-   Python
-   FastAPI
-   Pydantic
-   Google Gemini API (`google-genai`)

## Project structure

``` text
BriefReady/
├── backend/
│   ├── main.py
│   ├── analyzer.py
│   ├── schemas.py
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/
    ├── app/
    │   ├── page.tsx
    │   ├── layout.tsx
    │   └── globals.css
    ├── public/
    ├── package.json
    └── ...
```

## Getting started

### Prerequisites

Make sure you have the following installed:

-   Node.js and npm
-   Python 3.10 or later
-   A Google Gemini API key

### 1. Clone the repository

``` bash
git clone https://github.com/Gaurang-codes/BriefReady.git
cd BriefReady
```

### 2. Configure the backend

``` bash
cd backend
python -m venv venv
```

Activate the virtual environment:

**macOS / Linux**

``` bash
source venv/bin/activate
```

**Windows**

``` bash
venv\Scripts\activate
```

Install the backend dependencies:

``` bash
pip install -r requirements.txt
```

Create a `.env` file inside the `backend` directory:

``` env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
```

Replace `your_gemini_api_key` with your own API key. Keep `.env` private
and never commit it to GitHub.

Start the backend:

``` bash
uvicorn main:app --reload
```

The API will be available at:

-   API: http://127.0.0.1:8000
-   Interactive API documentation: http://127.0.0.1:8000/docs
-   Health check: http://127.0.0.1:8000/health

### 3. Configure the frontend

Open a second terminal:

``` bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:3000> in your browser.

Keep both the frontend and backend development servers running while
using the application.

## API

### `POST /analyze`

Accepts an informal project description and returns a structured
analysis.

**Request body**

``` json
{
  "description": "I need a website for my clothing business..."
}
```

The description must contain at least 20 characters and no more than
12,000 characters.

**Response overview**

``` json
{
  "project_summary": "...",
  "requirements": {
    "confirmed": [
      {
        "text": "...",
        "evidence": "..."
      }
    ],
    "unclear": []
  },
  "missing_information": [],
  "clarification_questions": [
    {
      "question": "...",
      "priority": "High",
      "reason": "..."
    }
  ],
  "project_brief": {
    "project_title": "...",
    "objective": "...",
    "target_users": "...",
    "scope": [],
    "assumptions": [],
    "constraints": [],
    "success_criteria": []
  },
  "deliverables": [
    {
      "name": "...",
      "description": "..."
    }
  ]
}
```

The backend also exposes `GET /` and `GET /health`.

## Configuration notes

-   The frontend currently calls the backend at `http://127.0.0.1:8000`.
-   The backend CORS configuration currently allows the local frontend
    origin `http://localhost:3000`.
-   If you change the frontend or backend host/port, update the API URL
    and CORS settings accordingly.
-   Gemini API usage is subject to Google's API availability, quotas and
    terms.

## Contributing

Contributions, suggestions and bug reports are welcome.

1.  Fork the repository.
2.  Create a branch for your change.
3.  Make your changes and test them locally.
4.  Commit your work with a clear commit message.
5.  Open a pull request describing what changed and why.

For bugs or feature ideas, open an issue in the repository:

**[GitHub Issues](https://github.com/Gaurang-codes/BriefReady/issues)**

Please avoid including API keys, credentials or private client
information in issues and pull requests.

## Feedback and contact

For questions, concerns or improvement suggestions, contact:

**Gaurang Srivastava**\
<gaurang2626@outlook.com>\
[LinkedIn](https://www.linkedin.com/in/gaurangs26/)\
[GitHub](https://github.com/Gaurang-codes)

## Current scope

BriefReady is under active development. Features and implementation
details may evolve. The current project is focused on the core analysis
workflow and local development experience; database-backed accounts,
cloud-synchronised history and other larger capabilities may be
considered in later iterations.

## License

No license has been specified yet. Until a license is added to the
repository, assume that all rights are reserved. Please contact the
repository owner before redistributing or reusing the code.

------------------------------------------------------------------------

Built by **Gaurang Srivastava**.
