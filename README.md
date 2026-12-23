# Recipes We Like

Recipes we like, collected from family, friends, and the web and kept in one place so they're easy to find. We didn't invent most of them. The site is at https://recipes.straut.net.

Every recipe is on one page, grouped by type, with a search box and buttons to narrow the list, such as Quick + Cheap + Healthy. Each recipe prints as a typed recipe card.

It's a small [Hugo](https://gohugo.io) site with its own templates and no theme.

## What's where

- `content/recipes/` - one folder per recipe
- `data/tags.yml` - the types and cuisines a recipe can use
- `data/jokes.yml` - secret replies in the search box
- `layouts/` - page templates
- `assets/css/site.css` - how it looks on screen
- `assets/css/print.css` - the printed recipe card
- `assets/js/filter.js` - search and the filter buttons
- `assets/js/theme.js` - the light/dark switch
- `static/` - the typewriter font, the icons, and the picture people see when a link is shared
- `.github/` - publishes the site, checks recipes people send in, and holds the recipe form
- `hugo.toml` - site settings, including how many minutes counts as "Quick"

## Adding a recipe

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Using this

Use anything here however you like, no credit needed. The one exception is the Courier Prime font, which has [its own free license](static/fonts/CourierPrime-OFL.txt).
