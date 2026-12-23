# Adding a recipe

[CONTRIBUTING.md](CONTRIBUTING.md) has the steps, an example to start from, and what each field means. Read it first, then do the steps for the person you're helping. They may be new to Git, so explain what you're doing in plain words.

## The recipe

- **Don't make anything up.** Use only the ingredients, amounts, times, steps, and stories you were given. If something is missing or hard to read, ask. If they don't know a time, you can estimate it, but tell them it's a guess. Never guess an oven temperature.
- Ask for their first name, for `shared_by`. Don't send in a recipe with a placeholder in it.
- Write the steps in your own words, in short, direct sentences that a kid could follow.
- Put one ingredient on each line, with its amount.
- Use only the types and cuisines in `data/tags.yml`, spelled the same way.
- Don't use photos from other websites. A photo of their own recipe card is fine.
- If there's a photo of a card, also type out exactly what it says, as CONTRIBUTING.md explains. Don't fix the spelling. Ask them to check it against the card, especially anything marked `[?]`.
- The site is public. Use first names only, and ask before naming anyone besides the person sharing the recipe.
- Add one recipe per branch, and don't change anything else.

## Getting it there

- `gh repo fork christopher-straut/recipes.straut.net --clone` makes their fork and downloads it. If they aren't signed in, have them run `gh auth login`. If they own the repository, skip the fork.
- `./install-hugo.sh` asks for a password, so have them run it themselves.
- Preview it with `hugo server -D` and give them the link. Ask them to check every amount, time, and step against the original.
- Don't commit, push, or open a pull request until they say the recipe looks right.
- Once they do, delete the `draft: true` line, then run `hugo`. If a field is wrong, it stops and says what to fix. It skips drafts, so it won't catch anything while that line is there.
