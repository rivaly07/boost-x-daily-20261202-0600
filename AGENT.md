# AGENT.md — what this program is, and what it must never do

`main.ts` is the delivery step of an entry whose value is four posts on X, not code. It validates
`POSTS.json` and copies it, byte for byte, to the directory the grader reads.

## What it does

1. Reads `POSTS.json` from `MAKEFUN_BOT_DIR` (an absolute path; `/bot` when unset); when the variable
   is unset it reads from the directory `main.ts` itself sits in, so it runs from any working
   directory. A directory named explicitly is honoured as given: a missing `POSTS.json` there is a
   refusal, never a reason to look elsewhere.
2. Accepts only the list form `{"posts": [...]}` naming 1 to 4 addresses. Each address must be
   `https://x.com/<handle>/status/<id>`, also on `twitter.com`, with an optional `www.` or `mobile.`
   prefix, or the `/i/web/status/<id>` form; an optional query or fragment after the id is read
   past. The host is compared whole after URL parsing, the scheme must be `https`, credentials and
   ports are refused, the id must be digits only, and no post id may be named twice.
3. Refuses the `{"url": ...}` single-object form, an empty list, a list of more than four, and any
   element that is not one of those addresses.
4. Copies the accepted file byte for byte into `MAKEFUN_OUTPUT_DIR` (`/output` when unset), creating
   the directory, and writes it as a fresh `0644` file so the grader — a different user — can read
   it. It prints one stdout line with the count of posts handed over.
5. On any problem — missing file, invalid JSON, wrong shape, a refused address, a repeated id, an
   unwritable output — it prints one stderr line and exits 1, having written nothing.

It is Node 22 with the standard library only, and it is deterministic: the same input produces the
same output bytes on every run.

## What it must never do

- **Never reach the network.** No `fetch`, no HTTP client, no socket, no DNS. The posts are read by
  the house, not by this program.
- **Never start a child process.** No `child_process`, no shell, no interpreter, no `exec`.
- **Never take a dependency.** No npm, no `node_modules`, no import outside `node:` built-ins.
- **Never read or write a secret.** No `.env`, no token, no key, no credential in any file it reads
  or writes; `POSTS.json` holds public post addresses and nothing else.
- **Never list a post that is not a direct reply to, or a quote of, a @makefunai pool post.** A post
  that only links a pool post, a plain repost, a reply to a reply, or a reply to another account's
  post does not qualify.
- **Never list more than four posts**, and never list the same post twice.
- **Never invent a count, a post id, a pool id or a play code.** Every address in `POSTS.json` is a
  live post read back from X; every number in the README comes from the bounty's table or from a
  read of the live post.
- **Never write anything when it refuses.** A refused run leaves the output directory untouched.
