# Research sprint: the Foundational Docs, fast edition

"The foundation of copy is research. Your goal is to understand your customers better than they know themselves." Before AI, the best copywriters split their time roughly 80% research, 5% writing, 15% chiefing (reviewing). Skipping research is how you end up with generic, surface-level copy that sounds like every other AI-written page.

## Contents

1. The original pipeline (Foundational Docs SOP)
2. The 20-minute version
3. Templates: reader snapshot, message brief, necessary beliefs, contrast map, voice card
4. Quick interviews
5. AI reader interviews
6. Deep-research prompt

---

## 1. The original pipeline

The SOP chains prompts in a deep-research AI tool, each step feeding the next:

1. **Research doc**: the AI plays an expert direct-response copywriter, critiques the current page, studies how to research for copy, writes a deep-research prompt for the product, and compiles at least six pages of research.
2. **Avatar sheet**: a detailed profile of the customer, built from the research.
3. **Offer brief**: what is offered, why it is different, why it matters.
4. **Necessary beliefs doc**: first the AI absorbs the "argument over words" lesson (copy is an argument leading to one belief, built on a unique mechanism). Then: marketing at its core is changing a customer's existing beliefs into beliefs that empower them to act, so list the few absolutely necessary beliefs a prospect must hold before acting, no more than six, as "I believe that…" statements.

All copy is then written from these documents. The SOP's own templates and reading material weren't part of the source files; the templates below are compact rebuilds for fast work: a hackathon, a site due tomorrow.

## 2. The 20-minute version

| Minutes | Step | Output |
|---|---|---|
| 0–8 | Mine real voices (web search if you have it, otherwise what the team knows) | 10–20 exact phrases, the tone, what everyone else says |
| 8–13 | Quick interviews (optional, but gold) | the exact words of 3–5 real people |
| 13–17 | Reader snapshot + message brief | two short blocks |
| 17–20 | Necessary beliefs + contrast map | up to six beliefs, one table |

Where to find real voices, in the site's language: Reddit (r/Romania, city subreddits such as r/Cluj or r/bucuresti, topic subreddits), Facebook groups and comment threads, comments under YouTube and TikTok videos on the topic, comments under news articles, app-store reviews of similar apps (the two- and three-star ones are the richest), Google Maps reviews of similar local businesses, product reviews on eMAG or Amazon, forums. Collect phrasing, not just topics: the exact words, the swearing, the jokes, the excuses.

Scan what everyone else says as well (competitors, NGO sites, campaigns, other teams in the same theme): that's the raw material for the contrast map.

## 3. Templates

### Reader snapshot

```
READER SNAPSHOT
Who exactly:        [age, situation, place, one defining detail; the narrower the better]
Where they meet us: [phone on the bus? a judge's laptop? a QR code on a poster?]
Already want:       [desires to channel]
Fear / annoyed by:  [about this topic]
Tried or seen:      [what they've seen before, and why it didn't stick]
Their words:        "…", "…", "…"   (real quotes marked real, guesses marked guess)
Awareness:          [unaware / problem / solution / product / most aware]
Emotional level:    [shame, guilt, apathy, grief, fear, desire, anger, pride], because […]
Identity they'd accept: […]   Identity they'd reject: […]
```

### Message brief

```
MESSAGE BRIEF
The project in one sentence a 12-year-old gets: […]
Big idea (the one thought that should stick): […]
Mechanism (what's new, different, better), named: […]
The one action: […]
What they get right away for doing it: […]
Proof we actually have: [demo, sourced numbers, interviews, prototype results]
What we must not claim: […]
```

### Necessary beliefs

```
NECESSARY BELIEFS (at most 6, in order; the last one is the North Star, the belief right before the action)
1. I believe that …
2. I believe that …
…
For each: what they believe now → how the page shifts it (prediction error, story, demo, reframe, proof) → the section where it happens
```

Example (A: forest-trash app):

1. I believe that the trash in my local forest is a real, fixable problem, not just how things are.
2. I believe that it isn't mostly people like me causing it, and it isn't my fault.
3. I believe that reporting it actually gets it cleaned, unlike complaining.
4. I believe that it takes me less than a minute.
5. I believe that I'm the kind of person who doesn't walk past a mess.
6. I believe that if I don't pin it, nobody will. (North Star)

Example (F: an app that splits shared bills between roommates):

1. I believe that the awkward part is asking, not the money.
2. I believe that an app can do the asking without it feeling cold.
3. I believe that setting it up takes less time than one awkward conversation.
4. I believe that my roommates will actually use it.
5. I believe that it costs nothing, or too little to think about. (only if true)
6. I believe that I don't have to be the bad guy anymore. (North Star)

### Contrast map

```
CONTRAST MAP
| What everyone in this theme says / shows      | What we do instead                  |
|-----------------------------------------------|-------------------------------------|
| "save the planet"                             | one place they love                 |
| green gradients, leaves, a hand with a seedling | […]                               |
| guilt plus big scary numbers                  | one face, then the number as proof  |
| "we", the team, talking about itself          | "you"                               |
```

### Voice card

```
VOICE CARD
Three traits, each as "X, not Y":  [bold, not aggressive] · [ironic, not cynical] · [clear, not dry]
Words we use:        […], […], […]
Words we never use:  […], […], […]   (start from the cliché radar)
One sample line in this voice: "…"
```

Everyone who writes for the site, and every screen from the hero to the error messages, works from the same card.

## 4. Quick interviews

The source's first rule is "no clean hands": get your hands dirty and talk to real people. The best research is the exact words of real people; his most profitable hook was a customer's phrase from a phone call. At a hackathon, real people are ten meters away: other teams, mentors, volunteers, staff. Anywhere else: five customers, five friends who fit the reader, a question posted in a group where the readers hang out.

Three questions, two minutes per person, and write down their exact words:

1. "When you hear '[topic]', what's the first thing that goes through your head?" (starting state and voice)
2. "Why do you think people like you don't [do the action / use stuff like this]?" (limiting beliefs; asking about "people like you" lowers their guard)
3. Once you have a hero: "Look at this for five seconds. What's it about? Would you keep reading?" (clarity and hook test)

Bonus: "What would make you actually do it?"

## 5. AI reader interviews

The source's "multiplier" move: when you can't talk to real readers, build them. From the reader snapshot, role-play the reader, one persona per angle (say the apathetic student, the anxious parent, the skeptical judge), and interview them: What do you think when you see this? What would make you scroll past? What would you never believe? Read the hero to each one and note the reaction.

Treat the answers as hypotheses. They show you angles; they don't replace a real human.

## 6. Deep-research prompt

For Perplexity, Claude Research or another deep-research tool. Adapted from the SOP's third research prompt:

```
You are a research assistant for a direct-response copywriter. We are building [PROJECT, one sentence] for [READER, specific] in [PLACE / LANGUAGE]. We need to understand this reader well enough to write a website that makes them care and [ONE ACTION].

Research and compile into one document of at least 6 pages:
1. The exact language this reader uses about [TOPIC]: quotes from forums, Reddit, comments, reviews and news comments, with links. Prioritize [LANGUAGE]-language sources.
2. Their frustrations, fears, guilt, jokes and excuses about [TOPIC]: what they say when they're being honest.
3. What they already want that [TOPIC] touches: money, health, kids, comfort, status, local pride, etc.
4. The beliefs that stop them from acting, and what they've tried before that didn't stick.
5. What competitors, campaigns, NGOs and apps in this space say and show (headlines, visuals, tone), and what people say about them.
6. Verified facts and statistics about [TOPIC] in [PLACE], each with its source and date.
7. Surprising, counterintuitive true facts that would challenge common beliefs about [TOPIC].
Mark clearly anything you could not verify.
```
