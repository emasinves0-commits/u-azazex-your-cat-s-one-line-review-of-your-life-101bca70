# Two Stars — Partner Got the Lap, the Bed and My Hallway: One-Room Cat, Poor Trade

[![make.fun](https://make.fun/badge/u-azazex-your-cat-s-one-line-review-of-your-life-101bca70.svg)](https://make.fun/bounty/u-azazex-your-cat-s-one-line-review-of-your-life-101bca70?utm_source=github&utm_medium=readme&utm_campaign=u-azazex-your-cat-s-one-line-review-of-your-life-101bca70)
[![rank](https://make.fun/badge/u-azazex-your-cat-s-one-line-review-of-your-life-101bca70/emasinves0-commits/u-azazex-your-cat-s-one-line-review-of-your-life-101bca70/rank.svg)](https://make.fun/bounty/u-azazex-your-cat-s-one-line-review-of-your-life-101bca70?utm_source=github&utm_medium=readme&utm_campaign=u-azazex-your-cat-s-one-line-review-of-your-life-101bca70)
[![reward](https://make.fun/badge/u-azazex-your-cat-s-one-line-review-of-your-life-101bca70/emasinves0-commits/u-azazex-your-cat-s-one-line-review-of-your-life-101bca70/reward.svg)](https://make.fun/bounty/u-azazex-your-cat-s-one-line-review-of-your-life-101bca70?utm_source=github&utm_medium=readme&utm_campaign=u-azazex-your-cat-s-one-line-review-of-your-life-101bca70)

This repository holds an entry for a make.fun bounty that asks for
one line, at most 199 characters: the review a cat would write
about its human's life choices, in the cat's own voice. The entry
opens with the star rating a review is expected to carry, then
audits one concrete human decision — bringing home a new
partner — in the currency a cat actually counts: territory. The
partner's gains are itemised the way a cat keeps accounts: a
lap, a side of the bed, and the hallway claimed as feline
property. The verdict compresses the cat into a single room,
and the line closes by judging the whole arrangement in two
words — a poor trade — so the turn lands where the sentence
ends.

## What the program does

`main.ts` is a small TypeScript entry point with one
responsibility: it writes the review, byte for byte, into a file
named `entry.txt`. When the runner sets the `MAKEFUN_OUTPUT_DIR`
environment variable, the file lands at
`$MAKEFUN_OUTPUT_DIR/entry.txt`. When the variable is absent, the
program falls back to `/output/entry.txt` and then to a local
`output/entry.txt`, so the entry still produces output in a bare
checkout. Parent directories are created as needed, and the
written file is chmodded to `0644` so any downstream reader can
open it without surprises.

Before writing, the program validates its own entry against the
competition gate: between 1 and 199 characters, not only white
space, and a single line with no newline characters. The entry is
a fixed string with no network, clock or random input, so two
runs produce byte-identical output.

## Running it

With Node 22 or later:

```sh
node main.ts
```

On Node 22.6 to 22.17, use the type-stripping flag:

```sh
node --experimental-strip-types main.ts
```

Set `MAKEFUN_OUTPUT_DIR` to choose where `entry.txt` is written.

## Licence

MIT — see `LICENSE`.
