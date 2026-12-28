# Gift Concierge

A gift finder that ranks real products and remembers who you shop for. Built as a group project for the 2026 Walmart case competition.

**[Try the live demo](https://am12523.github.io/gift-concierge/)** &nbsp;|&nbsp; [Watch the 27-second walkthrough (MP4)](media/demo.mp4)

[![Walkthrough: a birthday reminder, ranked picks, a gift note, and gift memory](media/demo.gif)](https://am12523.github.io/gift-concierge/)

You type one sentence, like *"Birthday gift for my brother Leo who loves camping, under $50, arriving by Friday in 94704"*. The app pulls out the category, budget, deadline and recipient, drops anything that breaks a constraint, and ranks the rest. It also skips things too close to what you gave that person before, suggests cheaper versions of trending items, and drafts the note.

## How the ranking works

**1. Filter.** Out of stock, over budget, too late, or a repeat of a past gift means it's out, however well it scores. Every dropped item keeps its reason. For Leo, 47 products become 8 in camping, 6 within budget, 4 that arrive by Friday, and 3 once last year's lantern is skipped.

**2. Score.** What's left gets a weighted score from 0 to 1.

| Signal | Weight | How it's measured |
|---|---|---|
| Interest match | 30% | share of the person's interests the product is tagged with |
| Trend | 30% | Google Trends search level over 90 days, US and California |
| Rating | 25% | 3 to 5 stars, rescaled |
| Reviews | 10% | log of the review count, so a 10,000-review item can't bury a niche one |
| Budget fit | 5% | cheaper is slightly better |

**3. Guard against noisy signals.** Searches for "spa gift set" were up 1,333%, but from almost nothing: its search level was 0.5 out of 100. So the level drives the trend score and growth is capped. And if a trendier item is rated under 4.5 stars, a better-rated neighbor can pass it.

```
$ python ranking/engine.py
1. Simple Modern 30 oz Insulated Trek Tumbler       $21.78   0.513   interest 0.50  trend 0.07  rating 0.85  reviews 1.00  budget 0.56
2. Energizer Vision HD LED Headlamps (2-Pack)       $18.56   0.455   interest 0.33  trend 0.14  rating 0.85  reviews 0.69  budget 0.63
3. GCI Outdoor Comfort Pro Rocker Camp Chair        $45.00   0.385   interest 0.33  trend 0.03  rating 0.75  reviews 0.84  budget 0.10

Left out:
   Energizer Vision LED Lantern, 1200 Lumens        already gave a lantern
   Lepro Collapsible LED Camping Lantern (4-Pack)   arrives Sat Dec 12, too late
   ...
```

## Gift memory

Shopping assistants already suggest gifts by interest and budget. We didn't find one that organizes what it remembers around the *person you're buying for*, so that's where we put the effort. After a purchase you can save the gift, the occasion and the tone of your note. Next time, similar gifts are skipped and the note starts in the same tone.

Remembering things about someone else is a privacy question, so everything it keeps is visible and has its own switch. You can pause memory for one search, forget a single gift, clear a person, or clear everything and undo it. Reminders are off until you turn them on, and the recipient is never contacted.

## The business case

We kept this deliberately modest. If 20% of eligible shoppers used it and one more in every hundred of them bought something, 100,000 accounts would bring about 200 extra orders and $8,000 in sales. At a 10% margin that's $800, which is the most the feature could cost for that group and still break even. All of those inputs are assumptions, so our recommendation was an A/B test against Walmart's current assistant before building anything bigger.

## What's real and what isn't

- Products, prices, ratings, reviews and sellers: 47 listings checked by hand on walmart.com on Dec 5, 2026.
- Trends: Google Trends exports for Sep 6 to Dec 4, 2026. They measure interest in a type of product, not sales of that exact item.
- Delivery dates: our own estimates for one ZIP code, assuming a Dec 7 order.
- Leo, Mom and their gift histories: made up.

There's no login, checkout or backend. Anything you enter stays in your browser tab.

## Running it

```bash
npm install
npm run dev                       # the app
npm test                          # app logic, including parity with the Python ranking
pip install pytest && python -m pytest
```

The app is React and TypeScript. The ranking model is plain Python with no dependencies, and the app carries a TypeScript port of it so the demo can run without a server. `python ranking/export.py` regenerates the app's catalog and 97 sample rankings, which `npm test` uses to check that the two versions agree.

| | |
|---|---|
| `ranking/` | the ranking model and catalog export |
| `data/` | product catalog and trend scores |
| `src/lib/` | request parsing, search, notes, reminders |
| `src/components/` | screens |
| `docs/` | built app, served by GitHub Pages |

## About

The competition prototype was a single 3,700-line file. This version splits it into modules, adds tests, and replaces Walmart's branding with a neutral design.

This is a student project. It isn't affiliated with or endorsed by Walmart, and product names belong to their owners.
