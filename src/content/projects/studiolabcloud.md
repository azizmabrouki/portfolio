---
title: StudioLabCloud
summary: The platform StudioLab sells its cloud services on. I designed it, built it alone and put it live in September 2026. By November, 8 customers were paying through it.
teaser: The platform StudioLab sells its cloud services on, from the first sketch to paying customers.
sheet: '01'
period: Feb – Sep 2026
role: Software engineering intern, final-year project
company: StudioLab
links:
  - label: Visit studiolabcloud.com
    href: https://studiolabcloud.com
facts:
  - label: My part
    value: All of it. Architecture, interface, code, tests and deployment
  - label: Team
    value: One developer, reviewed every sprint by the product owner and a cloud engineer
  - label: Shape
    value: Final-year project, 7 Scrum sprints, 3 releases
  - label: Now
    value: Live since September 2026. I look after it as a freelancer
screens:
  - placeholder: '[Screenshot: the public site]'
    caption: 'The public site: StudioLab’s offers, open to anyone, with the way in to the client portal.'
    src: /shots/studiolabcloud/public-site.webp
    size: [1440, 900]
    alt: 'StudioLabCloud’s public home page in French: StudioLab’s logo, a menu of cloud offers (virtual machines, cloud hosting, storage, telecom), a hero announcing GPU clusters, and the first pricing cards.'
  - placeholder: '[Screenshot: the client dashboard]'
    caption: 'The client portal: account health, the next renewals and each service’s usage.'
    src: /shots/studiolabcloud/dashboard.webp
    size: [1600, 900]
    alt: 'The client dashboard in French: account health at 75%, upcoming renewals, a help card, and four services with their status, disk, RAM or storage usage, billing cycle and next renewal. The client’s name and order references are blurred.'
  - placeholder: '[Screenshot: checkout]'
    caption: 'Checkout: monthly prices before and after VAT, paid through Stripe.'
    src: /shots/studiolabcloud/order.webp
    alt: 'The client portal in French: the cart is open over the catalogue with three monthly services, the totals before and after 20% VAT, and a button to pay with Stripe.'
  - placeholder: '[Screenshot: support desk, assistant handing over]'
    caption: The support desk, where the assistant passes a conversation to a person.
    src: /shots/studiolabcloud/handover.webp
    alt: 'Two screens in French. On the right, the assistant answers a refund request by passing it to an advisor and opening ticket 5. On the left, the client’s support inbox, its tickets blurred.'
stack:
  - Laravel 12
  - PHP 8
  - MySQL 8
  - Blade
  - Alpine.js
  - Tailwind CSS
  - Stripe
  - Jitsi
  - Ollama
  - Pest
  - Docker Compose
  - Nginx
  - GitLab CI
numbers:
  - value: '1,214'
    label: automated tests
  - value: '8'
    label: paying customers, Nov 2026
  - value: '3'
    label: releases in 7 sprints
decisions:
  - title: Expect the same message twice
    chose: Write each Stripe event down before acting on it. The database refuses a second copy, so a repeat changes nothing.
    over: Trusting every event to arrive exactly once.
    why: Stripe sends an event again when it isn’t sure the first one arrived. Nobody should end up with two orders because of a slow network, so I replay events in the tests to check.
    tradeoff: In the version I delivered in September, an event that fails halfway is recorded, but its retry looks like a repeat. A person has to pick it up.
  - title: Make every release easy to undo
    chose: Database changes in two steps. One release adds the new column, the next one removes the old.
    over: Rolling the database back when a release goes wrong.
    why: With real customers online, I asked what would happen if a release broke. The honest answer was that we had never been able to go back, and nobody had noticed because nobody had tried. With two steps, the previous version still runs on the new database, so going back means starting the old code again.
    tradeoff: Removing a single column takes two releases, and for a while the old and the new live side by side.
  - title: One application, with walls inside
    chose: One Laravel application split into modules that talk through contracts.
    over: Microservices from the first release.
    why: There was one developer, one database and one deadline. Walls inside the application gave me most of the separation without the extra servers, network calls and ways to fail.
    tradeoff: Automated tests guard the contracts around messaging and the assistant’s handover. The other walls depend on whoever reviews the code.
  - title: An assistant that knows when to stop
    chose: An assistant that recognises common questions, answers from the customer’s own account and the help articles, and passes refunds and anything it can’t solve to a person.
    over: A language model answering everything by itself.
    why: When someone asks about their own bill, a confident wrong answer is worse than no answer. A local model may reword a reply, under a daily limit, but it never decides what the reply says.
    tradeoff: It works from keywords, so unusual wording gets past it, and a person ends up with some questions a bigger model could have answered.
chapters:
  - title: What I’d change
    text:
      - Two things, starting with payments. A failed event should be retried by the platform instead of waiting for someone to notice it.
      - Then I’d give every module the contract tests that messaging and the assistant already have. They catch the shortcut you take when you’re tired, which is when you need them.
map:
  alt: 'Map of the system. The public site and client portal, and the back office, use one Laravel application. Inside it: accounts, catalogue, provisioning, support, messaging, billing and the module contracts between them. Billing sends charges to Stripe, which sends its messages back, each applied once. The support assistant can ask a local model to reword an answer, under a daily limit. The application uses one database.'
  frame: { label: One Laravel application, x: 0, y: 1.05, w: 3, h: 3.15 }
  blocks:
    - { id: clients, label: Site and portal, x: 0, y: 0, w: 1.5 }
    - { id: agents, label: Back office, x: 1.5, y: 0, w: 1.5 }
    - { id: accounts, label: Accounts, x: 0, y: 1.42 }
    - { id: catalogue, label: Catalogue, x: 1, y: 1.42 }
    - { id: provisioning, label: Provisioning, x: 2, y: 1.42 }
    - { id: support, label: Support, x: 0, y: 2.32 }
    - { id: messaging, label: Messaging, x: 1, y: 2.32 }
    - { id: billing, label: Billing, x: 2, y: 2.32 }
    - { id: contracts, label: Module contracts, x: 0, y: 3.22, w: 3 }
    - { id: stripe, label: Stripe, x: 3.45, y: 2.32 }
    - { id: assistant, label: Local model, x: 0, y: 4.6 }
    - { id: database, label: Database, x: 1.5, y: 4.6, w: 1.5 }
  lines:
    - [clients, frame]
    - [agents, frame]
    - [billing, stripe]
    - [frame, assistant]
    - [frame, database]
journey:
  - place: Before
    title: An order used to be an email.
    text:
      - If you wanted a server from StudioLab, you sent an email or picked up the phone. Someone wrote you a quote. Invoices and questions were handled one by one, outside any platform.
      - That works for a while. Then you get more customers.
  - place: Site and portal
    title: A customer opens the site.
    text:
      - A customer opens the site, picks a service, pays and gets on with their day. In their portal they can see what they have and when it renews. If something goes wrong they can open a ticket, send a message or get on a video call, and the team sees it from the back office.
      - 'I built all three sides: the public site, the client portal and the back office.'
    lit: [clients, agents]
    screen: 1
  - place: Module contracts
    title: Behind it, everything shares one application.
    text:
      - Money, services and people had to live in one application ==without getting in each other’s way==. A bug in billing costs a customer real money. A lost message can cost StudioLab the customer.
      - It also had to make sense to whoever opens the code after me. That ruled out a few clever ideas, and I don’t miss them.
    lit: [contracts, frame]
    decision: 3
    note: modular-monolith-first
  - place: Billing and Stripe
    title: They pay.
    lit: [billing, stripe]
    decision: 1
    screen: 3
  - place: Provisioning
    title: The service sets itself up.
    text:
      - The internship ended in September. In October I was back as a freelancer, working on what the first version had left to people.
      - Someone at StudioLab still had to prepare each new service by hand. Now the standard offers set themselves up, and customers can see how their service is doing, with figures from the hosting provider that refresh every 15 seconds.
    lit: [provisioning, catalogue]
    screen: 2
  - place: Support and assistant
    title: They need help.
    lit: [support, assistant, messaging]
    decision: 4
    screen: 4
  - place: Database
    title: Meanwhile, I release a new version.
    lit: [database]
    decision: 2
  - place: The whole application
    title: Working with AI
    text:
      - The structure, the rules between modules and what had to be tested were my decisions. Claude and Copilot wrote a lot of the code inside those lines. I read it, reworked what I didn’t like and tested it before it went in. I kept the payment code for myself.
      - Code that arrives fast needs something that can say no. On every push, GitLab runs the 1,214 tests, the style checks and a security audit of the dependencies used in production, and nothing merges until they pass.
    lit: [frame]
---
