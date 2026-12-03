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

We did not stop the world to rewrite our apps. Customers used them every day, and new features kept coming. So we took the brownfield approach: bring React Native into the existing web, iOS and Android apps, prove it in production, and grow it from the inside. In less than four months the polystack platform was in place, and none of the apps ever stopped shipping.

> We never stopped shipping. React Native grew inside the apps our customers already used.

<MigrationPath />

### React Native first

We started with a React Native workspace next to the existing apps. New features were built there as packages, and existing screens were rebuilt in React Native, one at a time. Each package was written once and ran on iOS, Android and the web.

### Shipped as dependencies

None of the apps had to change how it was built to use the new packages. The web app took them from npm. On mobile, we packaged React Native as ordinary native libraries: an AAR published for Gradle on Android, and an XCFramework distributed through Swift Package Manager on iOS. To a native engineer, React Native was simply another dependency with a version number. The release trains kept running, and each release carried a little more React Native.

This is the same model the [Expo brownfield guide](https://docs.expo.dev/brownfield/overview/) calls the isolated approach. The host app consumes React Native like any other library, so each side can move at its own pace.

### Rebuild everything

Release after release, more of each app moved to the shared packages. What stayed native was the frame: app start-up, navigation between the native and React Native worlds, and the platform integrations that only Swift and Kotlin can reach. The native apps were becoming thin shells around React Native.

### The road ahead: Expo and EAS

When I moved on, the next phase was already clear. Once the shells are thin enough, the model turns inside out. Instead of native apps hosting React Native, one [Expo](https://expo.dev/) app becomes the host for iOS, Android and the web, and the remaining Swift and Kotlin code moves into it as native modules.

From there, [EAS](https://expo.dev/eas) (Expo Application Services) can run the whole delivery pipeline: EAS Build for cloud builds, EAS Update for over-the-air updates, EAS Submit for the app stores, and EAS Workflows to tie them together. I left before that phase began, and I'm excited to watch the team take it there.

## Why Expo

Gradual adoption is harder than it sounds. It took a lot of tooling to let native and React Native code live side by side, ship together and be tested together. Adopting Expo gave us much of that tooling and a developer experience that made working across the stack a pleasure instead of a chore: a large set of well-maintained native modules and a clear way to write our own in Swift and Kotlin. It also set up the road ahead, since the same tools lead naturally to one Expo app.

## Three silos, one team

We started with three groups: web, Android and iOS. Every feature was built three times, by three teams, on three schedules.

Along the way those silos became one experience engineering group. Engineers picked up new languages quickly. In any given week we wrote Swift, Kotlin, TypeScript and React Native, and the line between a "mobile developer" and a "web developer" faded.

AI tools made a real difference here. They sped up learning an unfamiliar language and codebase, and gave engineers the confidence to ship changes outside their comfort zone.

The journey brought us together.

## Shipping faster

The new platform paid off where it matters most: for our customers.

- **Over-the-air updates.** Many fixes and improvements reach customers without waiting for an app store release.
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
