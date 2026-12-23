# Cart drawer, free gift and birthday gift

This is a Shopify theme based on Dawn. We are adding an automatic free gift, a birthday gift and subscription upsells to Dawn's own cart drawer.

**Read `_project/docs/project-brief.md` in full before doing anything.** It is the source of truth.

## Non-negotiable

- Extend Dawn's existing cart drawer (`cart_type` = `drawer`). Never create a second drawer or a new cart type.
- Follow Dawn's theme code principles and Shopify's best practices. When the reference code and Dawn disagree, Dawn wins.
- No frameworks or libraries. Render HTML with Liquid. Put customer-facing text in locale files.
- Never copy files from `_project/reference/` into the theme. They show behavior, not structure.
- Read the current version of a Dawn file before editing it. Do not rely on memory of Dawn.
- Never push to or publish a live theme. Use a development or unpublished theme, and ask before any `shopify theme push`.

## How to work

1. Compare the theme's Dawn version (`config/settings_schema.json`) with 16.2.0, the version the brief was checked against. Report differences that affect the cart.
2. Ask the brief's open questions that have no answer.
3. Work one stage at a time, in the brief's build order. Present a short plan for the stage, then wait for approval.
4. After each stage, run `shopify theme check`, list the Dawn files changed, and give the manual tests to run. Stop there until the developer confirms.

The developer is new and learning from this project. Explain what each change does and why, in plain language. Say clearly what was tested and what was not.

## Project folder

| Path | Contents |
| --- | --- |
| `_project/docs/project-brief.md` | Requirements, standards, rules and tests |
| `_project/docs/background-*.md` | How the first build worked, and its review. Read only if needed |
| `_project/reference/` | Code from the first build. See its README |
| `_project/discount-function/` | The discount function's source, added by the developer |

`_project/` is not part of the theme. Exclude it from theme check and from uploads.
