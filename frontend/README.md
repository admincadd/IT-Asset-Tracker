# SICCES IT Asset Hub

The frontend includes a central Device Register for CADD Mantra, DigiFootprints,
and Design Gateway. Device records can be added, searched, filtered, viewed, and
edited from the register. Dashboard totals are calculated from the same records.

## Run locally

```sh
npm install
npm run dev
```

Use `npm run build` to create a production build and `npm run lint` to check the
source.

## Device data

Until an API is connected, device records are stored in this browser's
`localStorage`. They are not shared across browsers or users. The initial
register is empty; dashboard counts update as records are entered. Do not use
this local demo storage as a production inventory database.
