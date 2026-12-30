# Promise Ledum portfolio

A static, multi-page portfolio site. Plain HTML, CSS and JavaScript, with no build step.

## Pages

| File | Section |
| --- | --- |
| `index.html` | Home: intro, selected work, what I do, about, contact |
| `software.html` | Software: five projects, product design, skills, working style |
| `engineering.html` | Engineering: experience timeline, engineering skills, contact |
| `business.html` | Business: Smoked and Spicy, the broiler business, figures |

## Structure

```
index.html
software.html
engineering.html
business.html
assets/
  css/styles.css   shared styles and motion
  js/main.js       progressive enhancement (nav glider, reveals, counters,
                   carousel, folder tilt, timeline fill, scroll progress)
  img/             photos used on the site
```

The site reads fully without JavaScript. Motion is turned off for visitors who set
"reduce motion" in their system settings.

## Placeholders still to fill

Each of these is a dashed box on the page and should be replaced with a real image:

- `software.html`: screenshots for the five project cards (TrimSlot, Fixhub, docmind,
  Mini-grid EPC simulator, PROLED website).
- `software.html`: booking, quote and reminder screens in the design section.
- `engineering.html`: photo of the 6 kW PV array and 15 kWh battery.
- `business.html`: photo of the chopped and packed chicken.

## Still to confirm

- The WhatsApp button links to `#contact` until a WhatsApp link is chosen. The private
  number is not published on the site.
- The product design wording on `software.html` describes flows and approach. Confirm it
  matches the work you want shown.

## Viewing locally

Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.
