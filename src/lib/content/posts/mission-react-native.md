---
title: Mission React Native
date: 2026-06-26
---

<script>
  import MissionCover from "$lib/covers/MissionCover.svelte";
  import MigrationPath from "$lib/MigrationPath.svelte";
</script>

<MissionCover />

Eight months ago I joined [Neo Financial](https://www.neofinancial.com/) with a clear mission: replatform. Build one codebase for our web and mobile apps, and one engineering team that moves together. Looking back, the amount of work we got done in that time would have been unthinkable just a few years ago.

This is the story of how we did it, what changed along the way, and a thank-you to the people who made it happen.

## The models moved as fast as we did

The timing mattered. About a week after I started, Anthropic released Claude Sonnet 4.5. By late November we had Google's Gemini 3 and Claude Opus 4.5, and OpenAI's Codex models were getting better with every release. Claude Opus 4.6 arrived in February and Opus 4.7 in April. Each release raised the bar for what one engineer could get done in a day.

Faster tools did not make the work simpler. They brought new questions to every part of the organization: how to review code you did not type, how to keep customer data safe, and how to share what works so the whole team benefits, not just a few early adopters. In a regulated fintech company those questions are not optional. None of this would have been possible without the people who saw the potential early and put the guardrails in place to use AI models safely.

## Brownfield, not big bang

We did not stop the world to rewrite our apps. Customers were using them every day, and the features kept coming. So we took the brownfield approach: bring React Native into the existing iOS and Android apps, prove it in production, and grow it from the inside. In less than four months the polystack platform was in place, and the native apps never stopped shipping.

<MigrationPath />

### 1. React Native first

We started with a React Native workspace next to the native apps. New features were built there as packages, and existing screens from the native apps were rebuilt in React Native, one at a time. Every package was written once and ran on both platforms.

### 2. Shipped as native dependencies

The native apps did not need Node or a JavaScript toolchain to use any of it. We packaged React Native as ordinary native libraries: an AAR published for Gradle on Android, and an XCFramework distributed through Swift Package Manager on iOS. To a native engineer, React Native was simply another dependency with a version number. The native release trains kept running, and each release carried a little more React Native.

This is the same model the [Expo brownfield guide](https://docs.expo.dev/brownfield/overview/) calls the isolated approach. The native app consumes React Native like any other library, so the two worlds can move at their own pace.

### 3. Rebuild everything

Release after release, more of the app moved over. What stayed native was the frame: app start-up, navigation between the native and React Native worlds, and the platform integrations that only Swift and Kotlin can reach. The native apps slowly became thin shells around React Native.

### 4. Move into Expo

Once the shells were thin enough, we turned the model inside out. Instead of native apps hosting React Native, an [Expo](https://expo.dev/) app became the host, and the remaining Swift and Kotlin code moved into it as native modules. Swift and Kotlin did not disappear. They became focused modules with a clear interface, and everything around them became one app.

### 5. EAS in the mix

With one Expo app, [EAS](https://expo.dev/eas) (Expo Application Services) could run the delivery pipeline:

- **EAS Build** builds the iOS and Android binaries in the cloud.
- **EAS Update** ships JavaScript and asset changes over the air. A build only accepts updates made for its runtime version, so an update can never reach a binary it does not fit.
- **EAS Submit** sends the builds to the App Store and Google Play.
- **EAS Workflows** ties them together in pipelines. A fingerprint of the native layer decides whether a change needs a new store build or can ship as an over-the-air update.

## Why Expo

Gradual adoption is harder than it sounds. It took a lot of tooling to let native and React Native code live side by side, ship together and be tested together. Expo gave us much of that tooling and a developer experience that made working across the stack a pleasure instead of a chore: a large set of well-maintained native modules, a clear way to write our own in Swift and Kotlin, native configuration kept as code, and a delivery pipeline built for React Native.

## Three silos, one team

We started with three groups: web, Android and iOS. Every feature was built three times, by three teams, on three schedules.

Along the way those silos became one experience engineering group. Engineers picked up new languages quickly. In any given week we wrote Swift, Kotlin, TypeScript and React Native, and the line between a "mobile developer" and a "web developer" faded.

AI tools made a real difference here. They sped up learning an unfamiliar language and codebase, and gave engineers the confidence to ship changes outside their comfort zone.

The journey brought us together.

## Shipping faster

The new platform paid off where it matters most: for our customers.

- **Over-the-air updates.** With EAS Update, many fixes and improvements reach customers without waiting for an app store release.
- **Faster release trains.** One codebase means one plan, and changes ship sooner.
- **A better testing strategy.** We invested in end-to-end testing, so we could move faster with more confidence.

The platform became an enabler. It lets us respond to customer needs faster than ever before.

## Tools, skills and teaching

A big part of my role was helping engineering keep up with the pace of change. I built internal tools, wrote skills for our AI coding agents, and ran workshops and training sessions so new practices spread across the whole team instead of staying with a few people.

## About those memes

Social feeds are full of memes saying developers will soon be out of work. I don't believe it. AI models make individuals and organizations far more efficient, but moving from a traditional software factory to an agentic one takes a great deal of work: new tooling, new habits, new safety practices and a lot of patience. Engineers do that work.

## Thank you

To everyone at Neo who was part of this journey, from leadership to our junior engineers: thank you. It was an amazing time to build software together at the start of a new era of engineering.

## A new era

I do miss the old days, and I'm glad I was part of the era when we wrote every line of code ourselves. But this new era brings back the excitement I felt when I started my career, when building things felt brand new.

Mission accomplished. On to the next one.
