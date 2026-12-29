# Probe's n8n workflows

Probe was built as nine small workflows, A to I, each with one job. That made it possible to test and fix one piece at a time.

| | Workflow | What it does | Status |
| :-- | :-- | :-- | :-- |
| A | [Resume ingestion](a-resume-ingestion.json) | Validates the form, reads the CV, embeds it in Pinecone | First version, replaced by D |
| B | [Retrieval test](b-retrieval-test.json) | Checks retrieval, question writing and scoring with a sample answer | Test bench |
| C | [**Interview turn**](c-interview-turn.json) | Scores an answer and decides the next question | Used by the app |
| D | [Upload and ingest](d-upload-and-ingest.json) | Turns the CV into searchable chunks and opens the interview | Used by the app |
| E | [List jobs](e-list-jobs.json) | Returns the open roles | Earlier version, the app now reads Supabase directly |
| F | [HR data](f-hr-data.json) | Collects candidates, scores and reports for the dashboard | Used by the app |
| G | [Create job](g-create-job.json) | Adds a role | Earlier version, now handled by the app |
| H | [Delete job](h-delete-job.json) | Removes a role | Earlier version, now handled by the app |
| I | [Final report](i-final-report.json) | Writes the final evaluation, saves it and emails the candidate | Used by the app |

## One interview turn (workflow C)

```mermaid
flowchart LR
  A[Webhook<br>answer arrives] --> B[Supabase<br>get the session]
  B --> C[Pinecone<br>6 most relevant CV chunks]
  E[OpenAI<br>embeddings] -.-> C
  C --> D[Aggregate<br>one context block]
  D --> F[OpenAI<br>score and next question]
  F --> G[Code<br>weighted score, end check]
  G --> H{Opening<br>question?}
  H -- no --> I[Supabase<br>save the turn]
  I --> J[Supabase<br>update progress]
  J --> K[Respond]
  H -- yes --> K
```

Choices worth a look:

- **Each score is judged on its own.** Technical accuracy, depth and communication are scored independently, so a fluent but wrong answer can't score well.
- **The total is calculated in code, not by the model:** 50% accuracy, 30% depth, 20% communication.
- **Transcription mistakes aren't held against the candidate.** The prompt judges meaning, not grammar.
- **Answers and CVs are treated as data.** Instructions hidden inside them are ignored.
- **Each candidate has their own Pinecone namespace,** so CVs never mix.

## Import them

1. In n8n, choose **Import from file** and pick a workflow.
2. Connect your own OpenAI, Supabase, Pinecone and Gmail credentials.
3. Replace `CHANGE-ME` with your webhook path and `YOUR-PROJECT` with your Supabase project.
4. The webhooks require **Header Auth**. Create a credential with the name `X-Probe-Key` and a long random value, then give Probe the same value in `N8N_WEBHOOK_KEY`.

These are cleaned copies: credentials, project addresses and IDs have been removed.
