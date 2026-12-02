---
title: StudioLabCloud
summary: StudioLabCloud is the web platform StudioLab uses to sell and support its cloud services. It brings together a public site, a client portal and a back office, with monthly Stripe payments, a support desk and an assistant that hands conversations to a person when needed. It has been in production since September 2026.
teaser: The web platform StudioLab sells its cloud services through, built as a modular monolith with Stripe payments and a support desk.
brief:
  problem: Orders went through quotes by email or phone. StudioLab needed one product to sell its cloud services, bill them every month and support its clients, that a small team can keep running.
  result: In production since September 2026, with **8** paying customers by November. A modular monolith where ==a replayed payment event is applied once==, a support desk whose assistant hands over to a person, and **1,214** automated tests.
sheet: '01'
period: Feb – Sep 2026
role: Software engineering intern, final-year project
company: StudioLab
contribution:
  - 'Designed the architecture: a Laravel modular monolith whose modules talk through PHP contracts, with decision records'
  - 'Built the public site, the client portal and the back office: server-rendered Blade pages with Alpine.js and Tailwind CSS, from phone to desktop'
  - Built monthly Stripe payments; each event is stored once under a uniqueness constraint before it is processed, with replay tests
  - 'Built the support desk: tickets, client messaging and video calls through self-hosted Jitsi, with room tokens signed on the server'
  - Built the support assistant and its handover to a person, with optional rephrasing by a local model under a daily quota
  - Wrote 1,214 automated tests (Pest) and the GitLab CI pipeline that runs them, the style checks and a dependency audit on every push; deployed with Docker Compose and Nginx to a VPS
# "What I'd change" stays hidden until it is written (optional field).
facts:
  - label: My part
    value: 'The whole website, from the public site to the client portal and the back office: architecture, interface design, implementation, tests and deployment'
  - label: Team
    value: Sole developer, reviewed every sprint by the product owner and a cloud engineer
  - label: Shape
    value: Final-year project, 7 Scrum sprints, 3 releases
  - label: Now
    value: In production since September 2026; I maintain it as a freelancer
screens:
  - placeholder: '[Screenshot: the public site]'
    caption: 'The public site: StudioLab’s offers, open to anyone, with the way in to the client portal.'
    src: /shots/studiolabcloud/public-site.webp
    alt: 'StudioLabCloud’s public home page in French: StudioLab’s logo, a menu of cloud offers (virtual machines, cloud hosting, storage, telecom), a hero announcing GPU clusters, and the first pricing cards.'
  - placeholder: '[Screenshot: the client dashboard]'
    caption: 'The client portal: account health, the next renewals and each service’s usage.'
    src: /shots/studiolabcloud/dashboard.webp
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
  - title: One deployable, hard module boundaries
    chose: A [[modular monolith]] in Laravel, whose modules talk ==only through explicit contracts== and DTOs.
    over: Microservices from the first release.
    why: One team, one database and a first release to ship. Contracts give most of the separation microservices promise, without the network hops, the extra deployments and the distributed failures.
    tradeoff: Nothing but discipline stops a module from reaching into another one. [[Architecture decision records|adr]] write down why each boundary exists, so it survives the next deadline.
    node: contracts
  - title: Webhooks that may arrive twice
    chose: '[[Idempotent]] webhook processing: each payment event is stored once under a database uniqueness constraint and ==applied once==.'
    over: Trusting every webhook to arrive exactly once.
    why: 'Payment providers retry deliveries, and a replayed event must not charge a client twice: replay tests check that each event is applied once.'
    tradeoff: One more piece of state to store and check on every event, and tests written for the replay cases.
    node: billing
  - title: An assistant that knows when to stop
    chose: An assistant in PHP that finds the intent by keywords and answers from the client’s account and help articles, with ==a handover to a person== for refunds and anything it can’t solve.
    over: A language model answering everything on its own.
    why: Answers about a client’s own account must be right and predictable. A local model only rephrases, under a daily quota per client, so cost stays bounded and ==a wrong answer is never the last word==.
    tradeoff: Keywords miss unusual wording, so the keyword list needs care, and some questions go to a person that a bigger model might have answered.
    node: support
diagram:
  title: The system, simplified.
  description: Visitors, clients and support agents use one Laravel application split into modules. Billing talks to Stripe and receives its webhooks; the support desk’s assistant can ask a local model to rephrase its answers. It runs in Docker Compose behind Nginx on a VPS.
  alt: 'Architecture diagram. The public site and client portal, and the back office, reach a Laravel modular monolith, run with Docker Compose, over HTTPS. Inside it: accounts, catalogue, provisioning, billing, support desk, messaging and the module contracts. Billing sends charges to Stripe and receives its webhooks, applied once. The support desk’s assistant can ask a local model to rephrase an answer, under a daily quota. The application uses one database.'
  columns: 6
  rows: 4
  groups:
    - id: app
      label: Laravel modular monolith · Docker Compose
      x: 0
      y: 1
      w: 4
      h: 2
  nodes:
    - id: clients
      label: Public site · client portal
      note: browse · order · pay · get help
      kind: client
      x: 0
      y: 0
      w: 2
    - id: agents
      label: Back office
      note: support and admin
      kind: client
      x: 2
      y: 0
      w: 2
    - id: accounts
      label: Accounts
      x: 0
      y: 1
    - id: catalogue
      label: Catalogue
      note: cloud services
      x: 1
      y: 1
    - id: provisioning
      label: Provisioning
      x: 2
      y: 1
    - id: billing
      label: Billing
      note: monthly · VAT
      accent: true
      x: 3
      y: 1
    - id: support
      label: Support desk
      note: tickets · handover
      accent: true
      x: 0
      y: 2
    - id: messaging
      label: Messaging
      note: chat · video calls
      x: 1
      y: 2
    - id: contracts
      label: Module contracts
      note: DTOs · decision records
      kind: service
      x: 2
      y: 2
      w: 2
    - id: stripe
      label: Stripe
      note: payments
      kind: external
      x: 5
      y: 1
    - id: assistant
      label: Local model
      note: Ollama · rephrasing
      kind: service
      x: 0
      y: 3
    - id: database
      label: Database
      kind: store
      x: 2
      y: 3
  edges:
    - from: clients
      to: app
      label: HTTPS
    - from: agents
      to: app
      label: HTTPS
    - from: billing
      to: stripe
      label: charges
    - from: stripe
      to: billing
      label: webhooks, applied once
      dashed: true
    - from: support
      to: assistant
      label: rephrase, daily quota
      dashed: true
    - from: app
      to: database
  narrow:
    columns: 2
    rows: 9.1
    alt: 'Architecture diagram, drawn top to bottom. The public site and client portal, and the back office, reach a Laravel modular monolith, run with Docker Compose, over HTTPS. Inside it: accounts, catalogue, the module contracts, provisioning, messaging, the support desk and billing. Below it, the support desk’s assistant can ask a local model to rephrase an answer; billing sends charges to Stripe and receives its webhooks, applied once. The application uses one database.'
    groups:
      app: { x: 0, y: 1.3, w: 2, h: 4.45 }
    nodes:
      clients: { x: 0, y: 0 }
      agents: { x: 1, y: 0 }
      accounts: { x: 0, y: 1.75 }
      catalogue: { x: 1, y: 1.75 }
      contracts: { x: 0, y: 2.75, w: 2 }
      provisioning: { x: 0, y: 3.75 }
      messaging: { x: 1, y: 3.75 }
      support: { x: 0, y: 4.75 }
      billing: { x: 1, y: 4.75 }
      assistant: { x: 0, y: 6.7 }
      stripe: { x: 1, y: 6.7 }
      database: { x: 0, y: 8.2 }
    lanes:
      database: left
---

## Context

StudioLab sells cloud services to small businesses: hosting, virtual machines, storage and business email. Before StudioLabCloud, orders went through quotes by email or phone. StudioLabCloud is the platform where those clients discover the offers on the public site, then order the services, pay for them every month and get help when something goes wrong.

I designed and built it as my final-year engineering project, from February to September 2026, and owned the whole chain: system architecture, interface design, implementation, tests and deployment. It shipped in three releases over seven Scrum sprints.

## The problem

Three concerns had to live in one product <mark>without tangling</mark>. **Money:** monthly payments, with VAT, where a bug costs a client real money. **Services:** what each client has ordered and what is running for them. **People:** tickets, messages and video calls with the support team, where a stalled conversation loses a client.

And <mark>a small team had to be able to run it</mark> and change it after I leave. That ruled out anything clever for its own sake.

## What I built

The whole website: the public site, the client portal and the back office, as server-rendered pages that work from phone to desktop. Behind them, a Laravel application split into modules with explicit contracts, so <mark>billing never reaches into support</mark> and support never reaches into billing. Monthly Stripe payments, with webhook processing that is safe to replay. A support desk with tickets, client messaging and video calls. In the last sprint, an assistant for first-level support that answers from the client’s account and help articles, and <mark>hands the conversation to a person</mark> for refunds and anything it can’t solve.

Around it: **1,214 automated tests**, architecture decision records, database migrations in two steps so a rollback never touches the data, and a GitLab CI pipeline that blocks any merge until the tests pass. It runs in Docker Compose behind Nginx on a VPS, and has been in production since September 2026.
