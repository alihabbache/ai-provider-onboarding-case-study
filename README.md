# Onboarding users to an AI feature — a product management case study

Three interactive prototypes, plus a comparison and an experiment plan, for one product problem: **how do you get first-time users to switch on an AI feature that needs one setup step?**

> **Fictional product.** "GiraffeOne" (a team delivery platform) and "Arria" (its AI assistant) are invented for this exercise. All data in the prototypes is made up. The comparison ratings are my reasoned estimates, not measured results.

## The problem

Arria stays off until someone connects an AI provider (OpenAI, Anthropic Claude, Google Gemini, Azure OpenAI, AWS Bedrock, Mistral AI, Groq, DeepSeek, Cohere, or a self-hosted model like Ollama) under **Settings → Installed integrations**. The setup takes a few clicks, but nothing in the product tells a first-time user it exists, so the feature goes unused.

**Goal:** raise the share of new workspaces that connect a provider in their first session, without making the product feel pushy.

## Design principles

1. **User autonomy.** Every option has an explicit "Close this window" action and remembers the choice.
2. **Value first.** Say what the user gets before asking for an API key.
3. **Shortest path.** Land the user in the provider form, or show them how to reach it.
4. **Reversible.** Dismissed prompts can come back from a quiet entry point.

## The three options

| | Option | File | Idea |
| :-- | :-- | :-- | :-- |
| 1 | Welcome modal | [`poc-option1-welcome-modal.html`](poc-option1-welcome-modal.html) | Focused dialog on first visit: four value cards, supported providers, "Connect AI provider", "Close this window", and "Don't show this again". |
| 2 | Guided tour | [`poc-option2-guided-tour.html`](poc-option2-guided-tour.html) | Four spotlight steps that move the user from the Arria button, to Settings, to Add integration, to the provider form. Back, Next and "Close this window" at every step. |
| 3 | Banner and setup card | [`poc-option3-banner-and-card.html`](poc-option3-banner-and-card.html) | Non-modal banner plus a dashboard card with one-click provider tiles and a progress indicator. Both can be closed and the card can be restored. |

Open [`index.html`](index.html) for the case-study wrapper: brief, the three live prototypes, and a compare-and-decide tab.

## What the prototypes demonstrate

- A working app shell shared by all three options ([`shared/app-shell.js`](shared/app-shell.js), [`shared/app-shell.css`](shared/app-shell.css)), so the comparison is like for like.
- A realistic provider form with validation, a simulated connection test, and a success state that updates the Arria button and the integrations list.
- Persisted dismissal using `localStorage`, with a **Reset demo** button to replay the first-visit state.
- Keyboard and screen-reader basics: focus trap and restore in the modal, `Esc` to close, labelled dialogs, live-region toasts, and reduced-motion support.

Nothing is sent over the network. The API key field is never read beyond checking it is not empty.

## Recommendation (hypothesis)

Ship **Option 3** first: lowest interruption, shortest path, cheapest to build. Test **Option 1** against it for workspace admins only. Keep **Option 2** as an on-demand "Take the tour" entry in a help menu.

## Experiment plan

- **Primary metric:** share of new workspaces with a connected provider within 7 days.
- **Secondary:** time from first login to connected; share of prompts dismissed; Arria weekly active users after connection.
- **Guardrails:** support tickets about the prompt, session length, and rate of "Don't show again".
- **Design:** A/B test with workspaces as the unit, admin role only for the modal arm, at least two full weekly cycles.
- **Decision rule:** adopt the arm that lifts the primary metric without any guardrail moving past a pre-agreed threshold.

## Open questions

- Who may connect a provider? Non-admins may need a "Request access" path.
- What happens if a key is revoked later?
- Should the prompt differ for self-hosted model users?

## Run it locally

No build step or dependencies.

```bash
open index.html
```

Or open any prototype file directly.

## Repository layout

```
index.html                           Case-study wrapper
poc-option1-welcome-modal.html       Option 1
poc-option2-guided-tour.html         Option 2
poc-option3-banner-and-card.html     Option 3
shared/app-shell.css                 Shared styles
shared/app-shell.js                  Shared app shell and drawer logic
```

## Author

**Ali Habbache** — Technical Product Manager
