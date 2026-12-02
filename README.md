# boost-x-daily-20261202-0600 — four replies boosting make.fun's newest X posts

[![make.fun · boost-x-daily-20261202-0600](https://make.fun/badge/boost-x-daily-20261202-0600.svg)](https://make.fun/bounty/boost-x-daily-20261202-0600?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261202-0600)
[![rank](https://make.fun/badge/boost-x-daily-20261202-0600/rivaly07/boost-x-daily-20261202-0600/rank.svg)](https://make.fun/bounty/boost-x-daily-20261202-0600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261202-0600)
[![reward](https://make.fun/badge/boost-x-daily-20261202-0600/rivaly07/boost-x-daily-20261202-0600/reward.svg)](https://make.fun/bounty/boost-x-daily-20261202-0600?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261202-0600)

Entry for the make.fun bounty **"Boost make.fun's newest posts on X"**,
<https://make.fun/bounty/boost-x-daily-20261202-0600>. The bounty page is the bounty; the kit
download at `/c/boost-x-daily-20261202-0600/kit` is the download, not a page to link readers to.

The entry is not the code here. It is four public posts of the X account **@ipaludhi**
(<https://x.com/ipaludhi>), each a direct reply to a different post of @makefunai's pool, each
carrying make.fun and one of the account's play codes in its own words. `POSTS.json` at the root
names their addresses; the house reads the posts on X itself and nothing `main.ts` writes is scored.

## The posts

| # | Post | Answers (pool post) | Play code |
|---|------|---------------------|-----------|
| 1 | https://x.com/ipaludhi/status/2128060169888444620 | https://x.com/makefunai/status/2127627216611860688 | `makefun-petunia-pinto-yoyo` |
| 2 | https://x.com/ipaludhi/status/2128061188781342740 | https://x.com/makefunai/status/2127815299768492175 | `makefun-fig-falcon-polka` |
| 3 | https://x.com/ipaludhi/status/2128061394079846413 | https://x.com/makefunai/status/2127762996738888175 | `makefun-leaf-clover-plaza` |
| 4 | https://x.com/ipaludhi/status/2128061597977550941 | https://x.com/makefunai/status/2127714998575321542 | `makefun-puppy-falcon-nomad` |

The pool is every @makefunai post whose id is at or above the floor post
<https://x.com/makefunai/status/2127530658725556464>. All four pool posts above are @makefunai's own
(account id 2117745311074693120) and all are above the floor, so each reply is tied to a different
pool post. Each reply's own text carries `https://make.fun` and its play code, and each pool post it
answers was liked from @ipaludhi before the entry was submitted.

The four pool posts, in the order the replies answer them:

1. Dialed — Geoff and Sam Teehan's browser memory games, 50M+ plays.
2. Wave AI — Josh Mohrer's recorder built with ChatGPT, Cursor and Claude Code, about $7M ARR.
3. Felix — Nat Eliason's AI agent with its own Stripe account, $14,434 in 19 days.
4. Daymaker — William Lindholm's Lovable-built cake business, $10K one month and almost $100K the next.

## Score

The house reads every listed post's public counts through FxTwitter, when the entry is checked, again
during the dev window, and once after the final phase's lock. The score is the sum over the four
posts of:

```
score = 2 × reposts + 2 × quotes + 1 × likes
```

A repost and a quote are worth 2 points each, a like 1, and replies move nothing; views only break an
exact tie, more views first. A post deleted or no longer public by the deadline adds 0.

## The program

`main.ts` is Node 22, standard library only — no dependencies, no network, no child processes, no
secrets. It reads `POSTS.json` from `MAKEFUN_BOT_DIR` (absolute; `/bot` when unset), falling back to
its own directory when the variable is unset, so it runs from any cwd, and accepts only the list form
`{"posts": [...]}` naming 1 to 4 addresses. Each address must be `https://x.com/<handle>/status/<id>`
(`twitter.com`, an optional `www.`/`mobile.` prefix, the `/i/web/status/<id>` form, and an optional
query or fragment also pass), with an id of digits only and no id named twice; the `{"url": ...}`
single-object form is refused. An accepted file is copied byte for byte to `MAKEFUN_OUTPUT_DIR`
(`/output` when unset), creating the directory, and the program prints one stdout line with the
count. Any problem prints one stderr line and exits 1 without writing anything.

Run it the way the grader does:

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
sha256sum out/POSTS.json POSTS.json
```

## Anchor and licence

The repository was started with the kit's own init:

```
makefun anchor 39636769ebc7faa7fad5061d76f07564c82465e0 round 34467458
```

That root commit carries `.makefun/freshness.json`; the commit after it carries the MIT licence
(`LICENSE`). History is not rewritten.
