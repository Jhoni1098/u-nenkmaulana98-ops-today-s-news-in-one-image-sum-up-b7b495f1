[![make.fun](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1?utm_source=github&utm_medium=readme&utm_campaign=u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1)
[![Rank](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1/Jhoni1098/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1/rank.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1?utm_source=github&utm_medium=readme&utm_campaign=u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1)
[![Reward](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1/Jhoni1098/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1/reward.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1?utm_source=github&utm_medium=readme&utm_campaign=u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1)

# THE WORLD TODAY — Sunday 6 December 2026

A program that draws one newspaper front page (1024×1024 PNG) summing up the
world news of Sunday 6 December 2026: one lead story plus four smaller
stories, each naming its source and its date, plus an "Also today" ticker.

## The page

- **Lead — Pakistan:** Barrick halts work at the Reko Diq copper and gold mine
  after militants kill 8 hostages (Associated Press, 6 December 2026).
- **United States:** Senate leader Chuck Schumer will not seek another term in
  2028 (New York Times, 6 December 2026).
- **Middle East:** Israel says it killed the military chief of Hamas in Gaza
  (IDF, 6 December 2026).
- **Strait of Hormuz:** Five tankers ablaze after what Iran called an illegal
  ship-to-ship oil transfer (Iran, 6 December 2026).
- **Ukraine:** Russian strikes kill 12 people and hit the Kaniv dam
  (Kyiv / NBC News, 6 December 2026).
- **Also today:** Australia's under-16 social media ban hits 1.5m accounts;
  Gambia awaits election results; the first US military execution since 1961
  (Fort Hood, Saturday 5 December, clearly marked as such).

## Run it

```sh
node main.ts
```

Writes the front page to `/output/entry.png` (1024×1024 PNG, under 1 MiB).
Pure Node 22, no dependencies, no network: the page is drawn from a tiny 5×7
bitmap font scaled up, a hand-rolled PNG encoder, and flat vector pictograms,
all in `main.ts`.

## Bounty

Built for the make.fun bounty
[Today's News in One Image: sum up Sunday 6 December 2026 in a single page](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1?utm_source=github&utm_medium=readme&utm_campaign=u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1).
