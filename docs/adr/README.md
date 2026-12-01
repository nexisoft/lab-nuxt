# Architecture Decision Records

One short file per decision: what we decided, why, and what it costs us.
Write a new record instead of editing an old one; mark the old one "Superseded by 00NN".

| #    | Decision                                                                                 | Status   |
| ---- | ---------------------------------------------------------------------------------------- | -------- |
| 0001 | [Payload as the CMS](0001-payload-as-cms.md)                                             | Accepted |
| 0002 | [Repo layout: Nuxt at root, Payload in `cms/`](0002-repo-layout.md)                      | Accepted |
| 0003 | [Free and open-source tools only](0003-free-tools-only.md)                               | Accepted |
| 0004 | [Optional services must not crash the site](0004-optional-services.md)                   | Accepted |
| 0005 | [Design tokens as CSS variables](0005-design-tokens.md)                                  | Accepted |
| 0006 | [Content source layer (mock or Payload)](0006-content-source-layer.md)                   | Accepted |
| 0007 | [SEO built in-house, editor side from Payload's SEO plugin](0007-seo-without-modules.md) | Accepted |

Template:

```md
# 00NN. Title

Date: YYYY-MM-DD · Status: Proposed | Accepted | Superseded by 00NN

## Context

## Decision

## Consequences
```
