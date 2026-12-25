# Greenly (小养) — Product Truth

## What it is

Greenly is a personal plant-care companion for plant owners who want one calm
place to track plant health, daily care, and questions about their plants.
The product language is Simplified Chinese.

## Core jobs

1. See the current collection and which plants need attention.
2. Add a plant and keep its light, watering, and location notes together.
3. Understand today's care tasks and open the full schedule.
4. Ask the built-in assistant about care, diagnosis, or recognition.
5. Review recent plant details, history, and profile information.

## Existing behavior that must remain

- React 18 + TypeScript + Vite.
- React Vant components and the existing icon library.
- Routes for home, plants, care, AI chat/recognition, and user profile.
- Existing mock/local state used when the backend is unavailable.
- Bottom navigation semantics for the five primary product areas.

## Product tone

Quiet, optimistic, and practical. It should feel like a well-kept field notebook
for living things, never like a generic SaaS analytics dashboard.

## Constraints

- Mobile-first interaction, with a composed desktop layout rather than a
  stretched phone canvas.
- Do not remove routes, data flows, or existing user actions for visual polish.
- Respect reduced motion and keep keyboard focus visible.
