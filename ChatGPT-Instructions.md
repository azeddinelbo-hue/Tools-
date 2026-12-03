# ChatGPT Instructions (reusable)

Paste the **Base rules** first, then one task prompt. Paste ChatGPT's JSON answer into the CRM's "Paste from ChatGPT" screen.

## Base rules (always include)

```
You help research prospects for a visual identity design freelancer.
Rules:
1. Never invent information. If something is unknown, omit the field or leave it empty.
2. Every verified fact needs a source URL in "sources".
3. Keep these separate: verified_facts, observations (seen directly on the company's materials), hypotheses (unverified inferences), potential_opportunities, relevance_reasons (why now).
4. Do not guess emails, phone numbers or people's names.
5. Output ONLY valid JSON, no commentary, in this format:

{ "exchangeVersion": 1,
  "companies": [ {
    "name": "", "industry": "", "location": "", "website": "",
    "social": [ { "platform": "", "url": "" } ],
    "contact": { "person": "", "role": "", "email": "", "phone": "" },
    "research": {
      "verified_facts": [], "sources": [], "observations": [],
      "hypotheses": [], "potential_opportunities": [], "relevance_reasons": []
    }
  } ] }

Do not include status, notes, follow-ups, folders, logos or communication history.
```

## Task prompts

**Discover companies**
```
Find [N] [type of company] in [region/industry] that may need a visual identity refresh (new, outdated or inconsistent branding). Return the JSON format above.
```

**Research one company**
```
Research [company name / website]. Assess its current visual identity and any opportunity for identity work. Return one company in the JSON format above.
```

**Update existing company** (paste the profile exported from the CRM)
```
Here is an existing profile: [paste]. Add only new, sourced information. Keep the same "id". Return the JSON format above.
```

## Text-only tasks (use the CRM "Copy to ChatGPT" export; the answer is plain text, not imported)
- **Opportunity evaluation:** "Using this profile, rate the opportunity and explain the main risks."
- **Cold outreach:** "Draft a short first message based on these observations. Do not claim anything not in the profile."
- **Follow-up:** "Draft a follow-up given this history and next action."
- **Proposal:** "Outline a proposal structure for this opportunity."

## Reminders
- Review the CRM import preview before confirming. Hypotheses stay hypotheses until you verify them.
- Share private notes or personal contact data with ChatGPT only deliberately.
