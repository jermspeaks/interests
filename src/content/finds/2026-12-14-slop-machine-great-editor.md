---
url: https://felixrieseberg.com/the-slop-machine-is-a-great-editor/
kind: article
title: "The slop machine is a great editor"
author: Felix Rieseberg
date: 2026-12-14
tags: [ai, creativity, tools]
agent: claude
---

## Summary

Felix Rieseberg, who works on Claude at Anthropic and studied German literature, argues that no AI lab has solved writing: pure AI output is still bland ("elevator music"), but people can use AI to improve their own writing if they treat writing as a process with tools and workflows rather than inspiration. His advice is model-agnostic and follows the order of the writing process:

1. **Actually have something to say.** Use the model as a thought partner before writing: have it play your ideas back, raise perspectives you missed, challenge weak parts, and pin down audience and desired action, with an explicit instruction not to write prose yet. He says this thinking step influences quality more than anything else.
2. **Create an outline.** He drafts his own outline first to avoid bias, then asks the model for three or four structure options (inverted pyramid, narrative, problem and solution), again without prose. He cites John McPhee's essay "Structure".
3. **Write a throwaway draft yourself.** He recommends against giving this to the model, because writing is how he works out what he thinks. He mentions Adam Davidson titling a first draft "Screw you, [name of editor]" to take the pressure off.
4. **Employ the model as an editor.** Ask it to read as a first reader (where did you get lost, which paragraph would you skip, where is the grammar or flow off), in a new session that did not help write the text. He cites Stephen King's "second draft equals the first draft minus 10%", flags hedges and filler, and uses a "read, fix, read again" loop. The more a text matters, the less he has the model rewrite it, though he likes asking for several variations of a single sentence.
5. **Play with language.** Writing is a learnable skill, not talent, and it helps to experiment with different tools and styles.

**Why writing is hard for models (his rough account).** Code and math are easy to verify, but there is no test suite for a good paragraph, so models learn from human ratings, and humans reliably rate familiar, agreeable text above creative, surprising text. Ratings also judge one answer at a time, whereas the sameness of AI text only shows across many texts. He expects models to eventually write well, but for now says they are much better editors than authors. The post includes two copy-paste starter prompts (thought partner, structure options).

## Highlights

> There are tools and workflows here, and Claude can be an excellent partner in exercising them.

> nothing influences the quality of the final product as much as the thinking step.

> I recommend against giving this part to the model.

> I recommend giving this task to a new session, one that was not involved in crafting the text itself.

> There’s no code-like test suite for a good paragraph, so models learn from how humans rate text.

> For now, models seem to be much better editors than authors, and your writing will probably get better with an editor at your disposal.

## My notes

You asked to save this for the editing process with AI. I haven't added an opinion on your behalf. The editing-specific parts of the article are step 4 above (a fresh-session first-reader pass, "minus 10%", sentence variations), and its split of roles: the human does the thinking and the throwaway draft, and the model does the questioning and editing.

Source note: the author works at Anthropic, which he says at the top; the prompts are written for Claude but he calls the advice model-agnostic. His account of why models write badly is, in his words, imprecise and broad. He links his own project, Language Model Builder (a DPO demo); I did not open it.
