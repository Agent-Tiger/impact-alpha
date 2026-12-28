# ImpactAlpha

Most donors assume charities differ a little in how much good they do. The evidence says the gap can be very large. ImpactAlpha makes that gap visible and helps you act on it.

![ImpactAlpha home page](docs/screenshot.jpg)

## Features

- **Charity explorer:** search and compare 38 charities by cost per outcome, evidence confidence, overhead and program spend, with the reasoning behind each rating.
- **Donation allocator:** enter an amount and cause areas, get a suggested portfolio, and compare it with typical giving. Results can be shared.
- **About:** how the ratings work and the research behind them.

The ratings come from a dataset bundled with the app (`artifacts/impact-alpha/src/data/charities.json`). Treat them as a starting point and check primary sources before donating.

## Stack

React, Vite and TypeScript in a pnpm monorepo, first built in Replit. A small Express API server is included.

## Run it

```bash
pnpm install
pnpm --filter ./artifacts/impact-alpha run dev
```

Set `PORT` or `BASE_PATH` to change where it is served.

## Author

[Hamza Usman](https://www.hamzau.xyz/) · [GitHub](https://github.com/Agent-Tiger) · [LinkedIn](https://linkedin.com/in/hamza~usman/) · [X](https://x.com/hamzzausman)
