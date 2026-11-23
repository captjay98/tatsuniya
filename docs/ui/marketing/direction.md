# Marketing design direction

Status: not run. No Figma or Stitch MCP is connected to this Kiro session. The only MCP servers available were `cloudflare-docs` and `context7`, neither of which produces design frames. Checked 23 Nov 2026.

## What this means

- `docs/ui/marketing/exploration/` does not exist and holds no frames. No exploration frames of the home hero, the tiers or the pricing page were made, and none are claimed.
- The step is optional (MKT-R16.2). The build continues from the mocks: `mocks/theater` (the reader baseline, its lamp, tokens and type) and the screens in `docs/ui/screens.md`.
- No design choice below is a result of an exploration. They are the starting constraints taken from the repository skill and steering.

## Starting constraints (from the mocks and steering, not from exploration)

- One system: the reader's tokens, Gentium Plus and Cormorant Garamond (self-hosted), buttons and the lamp (`design-quality`, `tech-and-budgets`).
- The first visual is the lamp or a plate from the repository, labelled "AI-assisted art". No stock photography and no third-party asset (MKT-R16.5).
- One idea per screen on a phone, checked at 360x800, 390x844 and 1440x900.
- The rules are in `.kiro/skills/marketing-design-taste/SKILL.md`; the steering that wins over it is `design-quality`, `art-direction`, `fright-and-safety` and `honesty`.

## Visibility caveat

The global skill `design-taste-frontend` (a skill under `~/.kiro/skills` or another global location) and any design MCP live outside the repository. They are not visible to Kiro or to a judge reading the repository. Only the repository skill and the recorded outputs are claimed: the skill `.kiro/skills/marketing-design-taste/SKILL.md` and this file. If a design MCP is connected later and frames are produced, change the Status line to `ran`, store the frames under `docs/ui/marketing/exploration/`, and record the choice and the reasons here.
