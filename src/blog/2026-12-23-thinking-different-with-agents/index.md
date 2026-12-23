---
title: Thinking Different with Agents
date: 2026-12-23
---

The collision between [my career move back to native iOS development](/blog/my-slow-return-to-a-swift-career/) and [the surge in the quality of agentic coding tools](/blog/agency/) means my career is in flux, to say the least. Maybe the most since I first started working full-time as a developer. I've had a goal in 2026 to lean into AI coding tools more, to become proficient at them. Software development is undergoing a paradigmatic shift. I want to keep building great software. So I'm experimenting with these tools, and my investigations are very encouraging.

I allowed an agent to run `git commit` for the first time in January, including the commit message. It felt weird at first. By the summer, when I had allowed agents to start running `git push` and open pull requests on their own, my output had doubled.

Double my productivity, wow! That's good, right? Kind of.

I was using agents to work harder, caught by the trap of my experience: "I know how to develop software. Here is this new tool to move faster. I'll keep trying to build products the same way, but faster." I was exhausted by it. When I zoomed out to think about what the tools could _actually_ do, I started investing more time into experimenting with new ways of working. I've had to adopt more of a beginner's mind here.

This post is a series of mini case studies in techniques or examples of using coding agents in a way that has increased my speed of product development by an order of magnitude. I'll cover some context along the way.

## Experiment With the Tools

If you want to learn how to use agentic coding tools then you need to start experimenting with them, including integrating them with existing tools. Agents can already run shell scripts, so what can we tell those agents to run? Apple ships Xcode with an extensive amount of software development tools: compilers, profilers, debuggers, automation test frameworks, simulators, and more. Most of the functionality in these tools is accessible via the command line, which means that it is accessible to agents. If you understand the capabilities and limitations of these tools then you can push your agents to use them _to accomplish something_.

Our goal when experimenting is to try to achieve some outcome, like a bug fix or feature. That outcome is the thing that we want to make accomplishable by the agent. We experiment to find what is possible.

You wouldn't expect a developer to be good at using a new tool right away, like a new language or framework. They'd need to use it a bit and experiment. They'd go slower and they'd be more curious than with a tool they know well. They would get better and faster as they experiment and learn.

Xcode has integration with Claude Code and other agentic coding tools. It also has support for agents to use it over MCP. Additionally, most things Xcode can do can also be done by agents running command line tools. I have a pretty strong opinion about which one I like using and why, because I tried each. You should too.

I was encouraged to be "unreasonable with agents" ([good blog post](https://felixrieseberg.com/how-to-be-more-ambitious-a-tutorial-for-humans-with-models/)) in order to _actually_ find their limitations. This was a key shift for me because it turned every interaction that I had with an agent into a challenge. Could I think of something the agent could not do? I'd try anyway. I intentionally instructed agents to accomplish things that I expected were beyond them. I was shocked how often it actually worked.

## Doing New Things

It's tempting to keep doing "the old task but with the new tool", and marvel at how fast we can do it. But these tools are _categorically_ different, so it makes sense that our day-to-day work using them would look categorically different too. Continuing to build software the way I already knew _but faster with agents_ just left me tired. Days were so intense.

{% pullquote %}
I realized I was working harder instead of smarter.
{% endpullquote %}

Fast forward to the fall. I'm at work. We have an app architecture. The code is organized fairly simply, it's not particularly modularized. How much time do compiles take? Not much _yet_ but I want to get ahead of any problems. There is no perfect architecture, of course. When making decisions like this, you have to use whatever evidence you have and your best judgement to make the best decision you can. I have enough experience to exercise good judgement, but here's what I did to make an informed choice.

First, I used agents to sift through the session logs of _other_ agents which had worked on the codebase, to find which code edits were being made most often. Those are worth optimizing for. Then I used agents to examine how the Swift compiler plans _those types of compiles_. I benchmarked our current compile times and then had agents generate a 10x larger app, expanded horizontally and vertically into the shape I expected it to grow. Then I re-ran the benchmarks.

I confirmed that compile times were going to become a problem, that we should do something now. But what? I needed to decide quickly because changing code organization would get harder as the app grew: the longer we waited, the more time it would take to do. This is the double-whammy of more code needing to be migrated _and_ slower compiles during the migration effort.

After brainstorming, I settled on two different possible approaches. I had agents run ahead with both, doing quick-and-dirty migrations of the current codebase in parallel worktrees. I benchmarked those compile times, re-generated 10x-larger codebases in each architecture, then re-benchmarked one last time. I had all the data I needed to leverage my experience to make the decision.

If using agents like that sounded useful, here are some other things I've been doing.

## Useful Techniques

The goal is to push the soft limitations of coding agents in order to find the hard limits. Then, to be creative in finding ways to work effectively within what can't be surpassed. It's like swimming across a current instead of against it.

### Agent Decisions

At the rapid pace of agentic development, decision-making is the bottleneck. I find myself making big decisions that used to take days of consideration, or even a committee, all on my own. And not infrequently. It becomes exhausting after a while. Coding with agents means that you have more decisions to make, so you should use agents to help you make those decisions.

If it sounds like I'm saying not to think for yourself, that isn't the case. This is about applying your decision-making effectively, asking yourself "how can I make better decisions faster?" Here's what I do.

Making a big decision? Agents can go gather data, analyze it, and cross-reference at a tremendous pace. Use agents to get you the context you need to make better decisions.

Making a small decision? Get the agents to give options and a recommendation. Critique it like you would a coworker's. The reality is that small decisions aren't going to be as worth your time anymore, like worrying about the layout of CPU registers in your compiled code.

### Q&A Inbox

It's tempting to have a lot of different agent sessions open in parallel, but you will exhaust yourself bouncing between them. Instead, I suggest having a single conversation that you communicate with. Its jobs are getting direction from you and driving actual work with subagents. Sometimes a subagent will need a question answered by you. By default, subagents push questions back up to the main conversation, which breaks my workflow.

So here's what I did: I built a Questions & Answers inbox. A place for agents to put their questions into a queue and for me to answer them asynchronously. My agents add metadata to the ticket they're working on and my local setup ([herdr](https://herdr.dev)) updates its UI to show me it has a question. The UI has a list of unanswered questions, the options the agent came up with and a recommendation. I can also ask follow-up questions or give a different answer, and all those decisions go onto the ticket. Keeping a single source of truth, outside of context windows, is really important. I'm fine with subagents waiting for answers because other subagents keep working. I'm optimizing for my own time and attention.

![A subagent's question goes to the questions inbox, where I answer it when I'm ready](./qa-inbox.svg)

The Q&A inbox has really helped me work more asynchronously with agents. I can't recommend it enough.

### Parallel Simulators

iOS simulators have a lot of background processes running that your app _probably_ doesn't need. For example, unless you're building a health app, your simulators don't need to be running the HealthKit service. Use [simslim](https://github.com/MobAI-App/simslim) to disable unneeded services, which reclaims some CPU cycles and a lot of RAM.

What shall we do with the extra RAM? Run more simulators. Run a bunch! I have a "simulator pool" that agents will check out and return simulators to (by renaming them with `xcrun simctl`). Parallel subagents run simultaneous simulators at once to verify code correctness. They all run headlessly in Device Hub. At faster speeds, [verification becomes a bottleneck](https://claude.com/resources/articles/running-an-ai-native-engineering-org) and giving agents more simulators gives them more chances to verify their work.

![Device Hub showing a pool of simulators, one of them claimed by an agent](./device-hub.png)

You do need to stop agents from melting your computer. macOS will shut itself off in the event of a thermal emergency, which agents will cause if you don't stop them. I've experimented with "build slot" systems, like the simulator pool, to avoid too many parallel compile tasks across worktrees. What I've found works best is to adjust the number of parallel tasks based on the system load averages. That responds to system pressure, to delay some compile tasks in order to keep things moving faster overall.

### Mock at Different Levels

Mocking data is not a new concept, and neither is mocking data at different levels of the stack. Sometimes you need fake JSON data to simulate HTTP requests, to verify UI changes on-screen. Other times, you can mock the API layer itself and run unit tests on the view model, [avoiding the comparatively slow UI layer altogether](https://shopify.engineering/reflex). Yet other times, you need to hit an _actual_ staging server from an _actual_ device. And sometimes, the API doesn't exist yet, but you still want to polish your UI.

![Which layers are real, mocked, or not used in view model unit tests, CLI Spec tests, UI checks, and actual devices](./mock-levels.svg)

Many of these approaches are more practical than ever because agents can quickly generate any mock at any level of the stack _whenever needed_. Some mocks are worth checking in for re-use. Other mocks are worth throwing away because they're only valuable while building a feature or fixing a bug. Treat mocks as disposable.

This isn't new either. [The Testing Pyramid](https://martinfowler.com/articles/practical-test-pyramid.html) describes how to practically test software at different levels of abstraction and fidelity, to economically get full test coverage. But I'll admit I haven't always effectively used _all_ levels of the pyramid; unit tests are easy to write but only test small pieces, while integration tests are harder to write and slower/flakier to run. Now that agents write the tests, there's no reason to avoid software testing at every level that makes sense for your app.

### Give Your Agent an iPhone

Maybe my spiciest suggestion yet. I have given my agents an iPhone. It's been a huge help. The iPhone stays permanently attached to my computer via cable, so that it's always charged. The phone has _absolutely_ no personal data – it doesn't even know my name. It stays face-down and its screen never locks. The phone has no passcode and without a passcode, iOS _never_ prompts to confirm permission to run XCUITests. _That is key_.

{% narrow %}

![I call it Claude's iPhone](./iphone.jpg)

{% endnarrow %}

I will have agents write throwaway XCUITests to confirm a bug and verify its fix on-device. I've had them write repeatable performance benchmarks by walking the app navigation, over and again, with repeatable timing. Physical devices provide a higher fidelity check than a simulator, especially for animations or performance tests. Giving one to an agent helps it check its own work.

Other times, an agent will need me to verify something looks or feels right on device. Maybe it's a gesture or something; agents can simulate the gestures, but my human taste will tell me if they're worth shipping. By the time I pick up the iPhone, agents have created a new staging user with appropriate test data, and have logged into that account for me. I know something needs testing because I built a "device testing" queue into herdr.

In the past, I profiled applications myself with Xcode Instruments. I'm good at it. Agents can do it about as well as me, but way faster. They can interpret traces with shocking canniness. The time I would have spent setting up the perfect staging user with the perfect test data so that I could compile the app with the correct build settings onto a test device _and then_ analyze the traces... it was tedious. That time is freed up now.

## Wrap Up

Agentic software development is a totally new paradigm. It makes sense that it would take time to adjust. I'm still adjusting too. No one really knows where all this is going but I want to share what I've learned, to hopefully help others whose careers feel similarly tumultuous.

If you've been building software for a long time, you are in some ways burdened by that experience. You "know how things are done" and _that_ experience may lead you to foreclose possibilities of how things _could_ be done instead.

However. You are also _empowered_ by your experience. You know what systems _can_ do, you know their capabilities, you know what is technically possible. You know the command line tools and you know the APIs. That technical understanding matters. Any random vibe coder can notice a bug in their app and tell AI to fix it; an experienced developer can notice the same bug and tell an agent "this might be a problem with our collection view layout, make sure we're using a decoration view instead of applying the visual differences on a per-cell basis." One of those two people is going to get more consistent, higher-quality results.

In my opinion, it comes down to this distinction:

- **Your knowledge of constraints is a burden.** Agents have opened up software in a huge way, and things that used to be far too time-consuming for practicality are becoming best practices.
- **Your knowledge of capabilities is a strength.** Knowing what systems _can_ do makes you able to direct agents to create better products, faster, to a higher degree of quality.

Software has become disposable. The cost to generate code has approached zero in a way that [makes a lot of developers sad](/blog/ai-coding-tools/). Fair enough. But that same disposability unlocks _a lot_ of new possibilities. Computers can use themselves now, at your direction. That's incredible! What are you going to do with that? How far can you push the bounds of creating great products? How could your customers benefit?

If your job is to care about iOS apps then you should try using coding agents to assist you in putting that care into practice. This is how we keep applying craft to our jobs, even when we don't write the code.
