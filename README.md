# GRS Construction website

A static one-page site. No build step: open `index.html`, or run `python -m http.server` in this folder.

## Before it goes live

Fill in `js/config.js`: WhatsApp number, phone, email, address. Until a WhatsApp number or email is there, the enquiry form can only write a message for the visitor to copy.

## Where things are

| To change | Edit |
| --- | --- |
| Contact details, rate used by the estimator | `js/config.js` |
| Text, specification, exclusions, questions | `index.html` |
| Text shown when a part of the drawing is picked | `parts` in `js/main.js` |
| Colours and layout | `css/style.css` |

The rate ₹2,250 is also written in `index.html` (page description, headline, footer and others). If it changes, search for `2,250` and update every place.

The house section is an inline SVG in `index.html` between `section:start` and `section:end`. 18 units = 1 ft.

## Publishing

Any static host works. On GitHub: Settings, Pages, deploy from branch `main`, folder `/ (root)`.

Typeface: Anek Latin by Ek Type, under the SIL Open Font License (`fonts/OFL.txt`).
