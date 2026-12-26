---
title: Agent Feedback
date: 2026-12-26
---

I've been working on a new app over the holiday break. Having some focus time for personal projects is a luxury not all developers have but I do enjoy it. The first time I built a new app over the break it was 2009 and it ended up launching my entire career! I have fond memories watching Evan Doll explain to CS193p students how `UITableViewDataSource` works and then clumsily trying it myself. In 2026, things are different. I'm different and I'm using different tools.

I'm using Claude on this app. I won't share too much about it right now except that it scratches my own itch, like my first CoffeeTimer app did. I've been working on it off and on for two weeks and I already use it every day. My goal has been to make as polished an app as possible, with iCloud syncing across iOS and macOS, without ever actually opening the Xcode project. Not because I can't understand the code, but because I want to see if I _need_ to understand the code. So far, I've been very successful.

Antoine van der Lee had [a great post recently](https://www.avanderlee.com/ai-development/review-coding-agent-work-mac-mini-phone/) about how to give feedback to agents on coding tasks. I don't use his custom tool ([AgentSnaps](https://agentsnaps.ai/)) because my app is fairly small and I don't need to give most feedback at that level of granularity. But if I were starting my app today I'd give it a shot.

Nevertheless, I _have_ been using a lot of the same techniques: batching feedback to the agent, batching fixes, and reviewing feedback after fixes go in. Agents prepare what needs reviewing to optimize my decision-making process. I've been leaving my Mac running overnight and I have a queue of things to test and give feedback on in the morning.

Antoine said “the gain for me is attention”, which is exactly what I mentioned in [my last post](/blog/thinking-different-with-agents/). Here are some other things I've found to help:

- Running my app side-by-side on an iPhone Duo with Claude (using Claude Code's remote control) to give feedback.
- A three-finger tap held for two seconds in the app triggers a "glitch recorder" where view frame history over the last ten seconds gets dumped to the disk, in a way that Claude can retrieve from my iPhone. This helps it narrow down the glitch I'm referring to.
- Working on my own, Claude merges subagent work into `main` and then marks it as needing approval. The approval state of feedback is managed in the repo so it never gets lost.
- Using second models to review work has been helpful. Sometimes a task requires using Opus or Fable right away, but it's often more economical to implement with Sonnet and have a bigger model review it. There are more rounds of feedback between agents and it takes longer, but it's more token-efficient.
- For quick iteration on small details, I find working with a design tool directly is still faster than giving instructions to Claude and waiting for a compile. I've been _able_ to use 2D design tools for a long time, even if I've never been proficient with them; I've been using that baseline know-how to direct Claude over Sketch's MCP connection. I'll have it create the UI as it is, change things in Sketch directly, then have it apply those changes across the app.

I've been having Claude take screenshots of the app over time, to visually record how it's evolved. I'm excited to share more in the new year.

When I built my first app in 2009, I started selling it. I never made that much money from it and the economics of selling apps have only gotten worse since then. I'm not sure if I should release my new app, either for sale or for free. I don't want a big support obligation, either, especially since (as I said) _I have not looked at the code_. But I don't want to give it away for free because I've worked hard on it. We'll see.
