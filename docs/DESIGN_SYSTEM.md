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

Figma: recreate these tokens as Figma variables and frame the Login, Dashboard, Tickets and Assistant screens at 375, 768 and 1280px. Add the link here.
