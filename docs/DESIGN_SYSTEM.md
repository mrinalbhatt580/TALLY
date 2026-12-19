# Design system

Direction: calm, dense-but-legible tooling for people who read queues all day. Cool slate surfaces with a deep teal brand colour; status colours are reserved for meaning.

| Token | Value | Use |
|---|---|---|
| paper | #EEF1F3 | page background |
| surface | #FFFFFF | panels, inputs |
| ink / ink-soft / ink-faint | #17212B / #4A5663 / #6B7785 | text (all pass 4.5:1 on surface except faint, used for secondary metadata only) |
| brand / brand-strong / brand-tint | #0E4B5A / #093843 / #DDEBEE | actions, selection |
| signal | #B7791F on #F6EAD2 | pending, high priority |
| danger | #B42318 on #FBE3E0 | urgent, errors |
| ok | #1F7A4D on #DDF1E6 | resolved |

- **Type:** Bricolage Grotesque for headings, Public Sans for body (next/font, self-hosted at build). Headings 30px/semibold; body 14px.
- **Spacing:** Tailwind 4px scale; panels p-4/p-6; page padding 16px mobile, 32px desktop.
- **Radius:** 6px controls, 10px panels.
- **Components:** Button (primary, secondary, ghost; sm, md), Input, Select, Badge (5 tones), Card, TicketsTable, VolumeChart, Chat.
- **Accessibility:** visible focus rings, skip link, `aria-current` nav, `aria-sort` table headers, live regions for loading and chat, text alternatives for the chart, reduced motion honoured.
- **Responsive:** sidebar collapses to a top bar with a menu button below 768px; tables scroll horizontally inside their own container.

## Key screens

### Login
Simple centred form with inline validation and clear error messages.

| Desktop | Mobile |
|---|---|
| ![Login desktop](screenshots/login-desktop.png) | ![Login mobile](screenshots/login-mobile.png) |

### Dashboard
Headline shows how many tickets need attention. Summary figures and a 14-day volume chart sit below it.

| Desktop | Mobile |
|---|---|
| ![Dashboard desktop](screenshots/dashboard-desktop.png) | ![Dashboard mobile](screenshots/dashboard-mobile.png) |

### Tickets
Searchable, filterable, sortable table with pagination.

| Desktop | Mobile |
|---|---|
| ![Tickets desktop](screenshots/tickets-desktop.png) | ![Tickets mobile](screenshots/tickets-mobile.png) |

### Assistant
Streaming AI chat with suggested prompts.

| Desktop | Mobile |
|---|---|
| ![Assistant desktop](screenshots/assistant-desktop.png) | ![Assistant mobile](screenshots/assistant-mobile.png) |

## Responsive behaviour
On screens narrower than 768px the sidebar becomes a top bar with a menu button, the summary figures move to two columns, and the tickets table scrolls sideways inside its own container.





