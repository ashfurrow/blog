---
title: Thinking Different with Agents
date: 2026-12-22
---

[My career move back to native iOS development](/blog/my-slow-return-to-a-swift-career/) combined with [a surge in the quality of agentic coding tools](/blog/agency/) means my career is in flux, to say the least. I've been trying to lean into agentic coding tools this year: I allowed an agent to `git commit` for the first time in January and by the summer my output had doubled. Is that good? Kind of.

I was using agents to work harder, but was caught by the trap of experience: "I know how to develop software, here's a new tool that will let me do what I've been doing but faster." I zoomed out to think about what the tools can actually do and started investing more time (and tokens) into new ways of working. I'm trying to keep a beginner's mind, while bringing my experience to bear.

This post is a series of mini case studies in techniques or examples of using AI in a way that has increased my speed of product development by an order of magnitude. (But to be fair, some of that improvement has come from writing less React Native.) I'll cover some context along the way.

## Experiment with the tools

The first thing you really need to do is to experiment with the tools that you already have available to you. Apple ships Xcode with an extensive amount of software development tools, such as compilers, profilers, debuggers, automation test frameworks, simulators, and more. Most of the functionality in these tools is accessible via the command line, which means that it is accessible to agents. If you understand the capabilities and limitations of these tools then you can push your agents to use them _to accomplish something_. That outcome is the thing that we want to make accomplishable by the agent.

You wouldn't expect a developer to be good at using a new tool right away, like a new language or framework. They'd need to use it a bit and experiment. Go slower and be curious. They get better as they experiment and learn.

I was encouraged to be "[unreasonable with agents](https://felixrieseberg.com/how-to-be-more-ambitious-a-tutorial-for-humans-with-models/)" in order to actually find their limitations. This was a key shift for me because it turned every interaction that I had with an agent into a test. Could I think of something the agent could not do? What if I insisted that it could do it? In order to find the limits of its capabilities, I intentionally told it to do things I expected it couldn't. I was shocked how often it actually worked.

## Doing New Things

It's tempting to keep doing "the old task but with the new tool", and marvel at how fast we can do it. But these tools are _categorically_ different, so it makes that our day-to-day work using them would look very different too.

I doubled my output from January to the summer. Part of that is just ramping up at a new job, granted. But building continuing to build software the way I knew how, but faster with agents, just left me tired. I realized I was working harder instead of smarter.

So. I'm at work. We have an app architecture. I look into how it's organized. Fairly simple, not particularly modularized. How much time are we spending on compile times? Not much _yet_ but I want to get ahead of any problems. There is no perfect architecture; you have to use whatever evidence you have and your experience to make what you hope is the best decision. Here's what I did.

First, I used agents to sift through the session logs of _other_ agents which had worked on the codebase, to find which code edits are made most often. Then I used agents to examine how the Swift compiler plans _those types_ of re-compiles. I benchmarked our current compile times and then had agents generate a 10x large app, expanded horizontally and vertically into the shape I expect it to grow. Then I re-ran the benchmarks.

Okay so I confirmed this would become a problem. But what is the solution? We would need an answer decide quickly because changing things later will get harder as the app grows. Our codebase was growing quickly; the longer we wait, the more time it will take. It's a double-whammy: more code means there is more to migrate _and_ slower compiles will slow the migration down too.

After brainstorming, I settled on two different possible approaches. I had agents run ahead with both, doing quick-and-dirty migrations of the current codebase in parallel worktrees. Then I benchmarked those compile times, re-generated 10x-larger codebases in each app structure, and then re-benchmarked. I had all the data I needed to leverage my experience to make the decision.

So, if using agents like that sound useful, here are some other things I've found useful.

## Useful Techniques

The goal is to push the soft limitations of coding agents in order to find the hard limits. Then to work effectively within what can't be surpassed, like swimming across the current instead of against it.

### Agent Decisions

At the rapid pace of agentic development, decision-making is the bottleneck. It's what I spend a lot of my work days doing, making big decisions that used to take days or committees, all on my own. It becomes exhausting after a while. You won't be able to work faster if you're still making decisions like you were without agents.

It sounds like I'm saying not to think, and that is not the case at all! But I try to ask myself "how can I make better decisions faster?"

Big decision? Agents can go gather data, and analyze it, and cross-reference at a tremendous pace. Use agents to get you the context you need to make better decisions.

Small decision? Get the agents to recommend something. Read their recommendation and critique it like you would a coworker's idea. The reality is that small decisions aren't going to be as worth your time anymore.

### Q&A Queue

It's tempting to have a lot of different agent sessions open in parallel, but you will exhaust yourself bouncing between them. Instead, I suggest having a single conversation that you communicate with. Its job is communicating with you, and driving work with subagents. But sometimes, a subagent will need a question answered. Nothing breaks my workflow like having too many questions stack up in one conversation.`

So, I built a questions inbox. My agents add metadata to the ticket they're working on and my local setup ([herdr](https://herdr.dev)) notices and shows I have a question to answer. The agent lists some options with a recommendation (see earlier, about getting suggestions on decisions), and my answer goes on the ticket. The agent is waiting on me but that's okay, I have five others working. I'll get to the questions when I can.

The Q&A inbox has really helped me work more asynchronously with agents.

### Parallel Simulators

First, you should know that iOS simulator have a lot of frameworks running that your app _probably_ doesn't need. Unless you're building a health app, your simulators don't need to be running the HealthKit service. Use [simslim](https://github.com/MobAI-App/simslim) to disabled unneeded simulators.

Second, now that you have RAM freed up from simslim, run multiple simulators at once. Like, run six. Why not? I have a "simulator pool" that agents will check out and return simulators to, by renaming them with `xcrun simctl`. Parallel subagents run simultaneous simulators at once to verify code correctness. At faster speeds, [verification is a bottleneck](https://claude.com/resources/articles/running-an-ai-native-engineering-org).

Third, stop agents from melting your computer. I didn't know that macOS would shut itself off in the event of a thermal emergency until just a few weeks ago. But it will, and agents will lead you there if you don't stop them. I've experimented with a "build slot" system, like the simulator pool, but what I find works best is to expose the system load to the agents and have them keep the 1-minute average under 40 or so. That responds to system pressure, which will delay some compile tasks but overall will keep things moving faster.

### Mock at Different Levels

Mocking data is not a new concept, and neither is mocking data at different levels of fidelity. Sometimes you need fake JSON data to simulate HTTP requests, to verify UI changes on-screen. Other times, you can mock the API layer itself and run unit tests on the view model, [avoiding the comparatively-slow UI layer altogether](https://shopify.engineering/reflex). Yet other times, you need to hit an actual staging server.

These aren't new techniques, and using different levels of mocked fidelity is not new either. But these approaches are more practical than ever because agents can whip up a fake API response or whatever you need _whenever you need_. Some mocks are worth checking in for re-use. Other mocks are worth throwing away because they're only valuable while building a feature or fixing a bug. Treat mocks as disposable and/or replaceable.

### Give Your Agent an iPhone

Maybe my spiciest suggestion yet. I have given my agents an iPhone 12 mini. It stays permanently attached to my computer via cable so it's always charged. It stays face-down. The phone has _absolutely_ no personal data – it doesn't even know my name. Its screen never locks and the phone has no passcode. No passcode means that iOS _never_ prompts me to confirm permission to run XCUITests. That, it turns out, is key.

{% narrow %}

![I call it Claude's iPhone](./iphone.jpg)

{% endnarrow %}

I've had agents write throwaway XCUITests to confirm a bug and verify its fix. I've had them write repeatable performance benchmarks by walking the app navigation, over and again, with repeatable timing. Physical devices get your a higher fidelity check than a simulator, especially for animations or performance tests.

Other times, an agent will need me to verify something looks or feels right on device. Maybe it's a gesture or something; agents can simulate the gestures work, but my human taste will tell me if they're worth shipping. By the time I pick up the iPhone, agents have created a new staging user with appropriate test data, and have logged into that account for me.

In the past, I profiled applications myself with Xcode Instruments. I discovered that agents can do that and they can interpret the results with shocking canniness. The time I would have spent getting the perfect staging user set up with the perfect test data so I could compile my app with the right build settings onto a test device and the analyze the traces is now largely spent doing something else.

## Wrap up

If you've been building software for a long time, you are in some ways burdened by that experience. You "know how things are done" and that experience may lead you to not think of how things _could_ be done instead, with the new tools. Agentic software development is a totally new paradigm. It makes sense that it takes time to adjust to it.

However. You are also _empowered_ by your experience. You know what systems _can_ do, you know the capabilities, you know what's possible. You know the command line tools and you know the APIs. A vibe coder could notice a bug in their app but might struggle with getting an agent to fix it; an experienced developer can notice the same bug and tell an agent "this might be a problem with our collection view layout, use a decoration view instead of applying the visual differences on a per-cell basis."

In my opinion, it comes down to this distinction:

- **Your knowledge of constraints is a burden.** Agents have opened up software in a way, transforming what used to be too time-consuming to be practical into new best practices.
- **Your knowledge of capabilities is a strength.** Knowing what iOS' toolkit _can_ do makes you able to direct agents to create better apps, faster, to a higher degree of quality.

Software has become disposable. The cost to generate code has approached zero in a way that [makes a lot of developers sad](/blog/ai-coding-tools/). But that also unlocks _a lot_ for those who wield it. If software were disposable, what could you do with it? How far could you push the bounds of creating great products? How could your customers benefit?

If your job is to care about an iOS app, then you should try using coding agents to help you put your care into practice. This is how we keep applying craft to our jobs, even when we don't write the code.
