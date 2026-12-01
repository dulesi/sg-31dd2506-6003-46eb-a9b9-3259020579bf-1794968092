---
title: Dedicated Panic Intervention Flow
status: in_progress
priority: high
type: feature
tags: [panic, ai-coach, modal]
created_by: agent
created_at: 2026-12-01T16:53:40Z
position: 6
---
## Notes
Panic button UI/appearance on ProgressTab must stay 100% untouched. Only its click behavior changes: instead of opening the Coach tab, it opens a dedicated full-screen Panic modal (PanicFlow.tsx), isolated from CoachTab state/prompts.

Flow: Step 1 trigger selector (5 options: hunger, stress, fatigue, boredom, habit) -> Step 2 intensity selector (4 color-coded levels: mild/moderate/strong/emergency) -> AI call to /api/ai-coach with new type "panic-intervention" -> result screen shows ONE item strictly from the allowed list + one action step -> "I don't have this at home" button, max 3 clicks per session, each click excludes the previous item and requests a new different item from allowed list only.

Allowed items list (AI must pick only from these, never invent): Sparkling Water, Mint Tea, Cucumber, Green Tea, Raw Almonds, Walnuts, Pumpkin Seeds, Carrot Sticks, Celery, 85%+ Dark Chocolate, Cinnamon Sticks, Unsweetened Cocoa Powder, Hard-Boiled Eggs, Plain Greek Yogurt, String Cheese, Turkey Slices.

Existing daily panic click limit (incrementPanicClick, 10/day) stays unchanged in app.tsx.

## Checklist
- [x] Create src/components/PanicFlow.tsx: trigger selector, intensity selector, loading/error/result states, excluded-items retry logic (max 3)
- [x] Add "panic-intervention" request type to src/pages/api/ai-coach.ts: strict allowed-items list in system prompt, excludedItems support, JSON {item, action} output
- [x] Wire PanicFlow into src/pages/app.tsx: panic click opens PanicFlow modal instead of Coach tab, keep existing daily limit modal logic untouched
- [x] Verify ProgressTab panic button visual/markup is untouched

## Acceptance
Tapping "PANIC! I WANT SUGAR" opens a dedicated trigger+intensity flow (not the Coach tab), returns one allowed-list item with an action step, and allows up to 3 "I don't have this at home" swaps before disabling the button.