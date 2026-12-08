# inkedOut

**A social app I designed, built, shipped, and run on my own — as a set of small services.**

inkedOut is a social app I've been building and running on my own: a Flutter client, one
reactive edge service, and a few small services for posts, identity, media, and location. This
repository is its **engineering portfolio** — a walkthrough of how it fits together, how it's
deployed, and what I'd do differently.

> **Source is private.** I'm building inkedOut as a business, so the code lives in private
> repositories.

> **AI disclosure.** This documentation was generated with AI assistance from my own notes and
> codebase, then reviewed by me. The inkedOut system and its code are my own work.

**🌐 View the site:** open `index.html`, or visit the published [GitHub Pages](https://jbuchanan00.github.io/inkedOut/index.html) site.

**🎬 See it in action:** [demo.html](https://jbuchanan00.github.io/inkedOut/demo.html) — a short screen recording of the app in use.

---

## What it is

A service-oriented system with a thin client-facing edge, focused backend services, and strict
data ownership. Services talk HTTP/JSON for domain operations and gRPC for media.

### Architecture at a glance

```mermaid
flowchart TB
  subgraph clients["Clients"]
    Snek["Mobile app (Snek) — Flutter"]
  end

  Nginx["nginx — reverse proxy, TLS, static media"]
  Signal["API gateway (Signal) — Java 24 / Spring WebFlux"]

  subgraph core["Core services"]
    Nectar["Posts service (Nectar) — SvelteKit"]
    Polvo["Core API (Polvo) — Go"]
    Poppy["Media gateway (Poppy) — Go"]
    Tortuga["Image service (Tortuga) — Go"]
  end

  PG[("PostgreSQL + PostGIS")]
  Redis[("Redis")]
  Media[("Media volumes")]
  Ext["Google · Meta APIs"]

  Snek -->|HTTPS · gRPC| Nginx
  Snek -.->|first OAuth call| Ext
  Ext -.->|OAuth redirect| Nginx
  Nginx -->|HTTPS| Signal
  Nginx -->|gRPC upload| Tortuga
  Signal -->|REST| Nectar
  Signal -->|REST| Polvo
  Signal -->|REST| Poppy
  Poppy -->|gRPC stream| Tortuga
  Nectar --> PG
  Polvo --> PG
  Polvo --> Redis
  Tortuga -->|writes| Media
  Nginx -->|media files| Media
```

## Services

| Service | Role | Stack | Details |
| --- | --- | --- | --- |
| **Mobile app** (`Snek`) | Cross-platform client | Flutter / Dart, gRPC | [snek.html](snek.html) |
| **Posts service** (`Nectar`) | Post metadata API | SvelteKit 2 / Svelte 5, TypeScript, Vitest | [nectar.html](nectar.html) |
| **API gateway** (`Signal`) | Edge / orchestration | Java 24, Spring WebFlux, JWT | [signal.html](signal.html) |
| **Core API** (`Polvo`) | Core domain API | Go, sqlc, pgx, PostgreSQL, PostGIS, Redis | [polvo.html](polvo.html) |
| **Media gateway** (`Poppy`) | HTTP → gRPC bridge | Go, gRPC, protobuf | [poppy.html](poppy.html) |
| **Image service** (`Tortuga`) | Image processing | Go, gRPC, libvips | [tortuga.html](tortuga.html) |

## Engineering highlights

- **Different tools for different jobs.** Go for the services that lean on concurrency, Java's
  reactive stack for the edge, SvelteKit for post metadata, and one Flutter codebase for the client.
- **Streaming photo uploads.** Photos arrive as gRPC streams and are written to three sizes at
  once; if any fails, the partial files are cleaned up.
- **Location search.** PostGIS with a spatial index handles radius search, and Redis caches the
  reads that repeat.
- **Typed contracts.** Protobuf is generated for Go and Dart, and sqlc checks the SQL at build
  time, so mistakes show up before the code runs.
- **A database per service.** No service reads another's tables; they talk over APIs, so each
  schema can change on its own.
- **Run like a product.** Versioned releases, health checks, and load-tested targets — treated as
  something to operate, not a demo.

**What I'd do differently:** I split it into services to learn system integration, and I'd still
do that. But I'd combine more of them (I folded location into the core API) and start in Go instead of
building a SvelteKit service first, since the product turned out mobile-first.

Full write-up: [Engineering decisions](engineering.html).

## Reliability & load testing

The upload path has a **k6 gRPC test** that streams real images and checks latency and error
rate:

| Metric | Threshold |
| --- | --- |
| First-message latency (p95) | `< 250 ms` |
| Stream error rate | `== 0` |
| Messages received | `== expected` |
| Checks | `== 1` |

Thresholds make the test a gate rather than a report. See [Reliability](reliability.html).

## Infrastructure & delivery

- **Multi-stage containers** per service (build with the full toolchain, run slim).
- **Per-repository CI** that builds and publishes independently.
- **Versioned images** in a private container registry — deploy a version, not `latest`.
- **Docker Compose** describing services, per-service PostgreSQL, Redis, and media volumes on a
  shared private network.
- **Hosted alpha** environment, with the media path reachable for load testing.

See [Infrastructure & delivery](infrastructure.html).

## Repository layout

```
inkedOut/
├─ snek/          Flutter client
├─ nectar/        SvelteKit post-metadata API
├─ signalapi/     Java / Spring WebFlux edge
├─ polvo-remake/  Go core domain API
├─ poppy/         Go gRPC media gateway
├─ tortuga/       Go gRPC image service
├─ load_testing/  k6 gRPC harness
└─ docker-compose*.yaml
```

Each service is its own repository on the code host; this repository is a separate, public
documentation site.

## Contact

- Email: [josh.buchanan00@gmail.com](mailto:josh.buchanan00@gmail.com)

---

<sub>This repository documents the engineering of a work-in-progress product; product specifics,
data models, and production configuration are intentionally not published.</sub>
