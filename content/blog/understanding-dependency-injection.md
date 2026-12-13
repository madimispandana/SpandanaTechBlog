---
title: "Understanding Dependency Injection Lifetimes in ASP.NET Core"
slug: "understanding-dependency-injection"
excerpt: "A practical walkthrough of Transient, Scoped, and Singleton lifetimes in the .NET dependency injection container—and how to avoid subtle captive dependency bugs."
date: "2026-12-08"
categories:
  - ".NET & C#"
  - "ASP.NET Core"
  - "Software Engineering"
tags:
  - "Dependency Injection"
  - "C#"
  - "ASP.NET Core"
  - "Service Lifetimes"
  - "Sample"
featured: true
draft: false
coverImage: "/assets/images/cover-dotnet-di.jpg"
coverAlt: "Minimalist dark geometric prisms with a subtle crimson rim light illustrating modular software dependencies"
---

> **Sample Article Notice:** This is placeholder technical content created to demonstrate article typography, syntax-highlighted code blocks, tables, and the table of contents. You can edit or delete it anytime from Pages CMS.

Dependency injection (DI) is built directly into the core of modern .NET applications. Rather than instantiating collaborators with `new` inside a class, services declare their dependencies through constructors and let the runtime container construct, wire, and dispose of them cleanly.

Choosing the **right service lifetime** is one of the most important habits when structuring an ASP.NET Core application. A mismatched lifetime can introduce memory leaks, thread-safety bugs, or unexpected shared state across concurrent HTTP requests.

## The Three Built-In Service Lifetimes

The `IServiceCollection` container provides three primary registration lifetimes, each controlling how often an instance is created and when it is disposed:

| Lifetime | Created When | Disposed When | Typical Use Cases |
| --- | --- | --- | --- |
| **Transient** | Every time requested | End of the request scope (if `IDisposable`) | Lightweight, stateless helpers and mappers |
| **Scoped** | Once per client request (or explicit scope) | End of the HTTP request | `DbContext`, unit-of-work services, per-request context |
| **Singleton** | Once for the application lifetime | Application shutdown | Configuration caches, `HttpClientFactory`, stateless clients |

### Registering Services in Program.cs

In a minimal hosting model, services are registered against `builder.Services` before `builder.Build()` is called:

```csharp
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Created once for the entire lifetime of the host
builder.Services.AddSingleton<IClock, SystemClock>();

// Created once per incoming HTTP request
builder.Services.AddScoped<IArticleRepository, ArticleRepository>();

// Created fresh every time a consumer asks for it
builder.Services.AddTransient<ISlugGenerator, SlugGenerator>();

var app = builder.Build();
app.Run();
```

Notice how each registration pairs an interface with a concrete implementation. This keeps business logic testable because unit tests can substitute lightweight fakes without booting the full web host.

## Avoiding Captive Dependencies

A **captive dependency** occurs when a longer-lived service (such as a `Singleton`) depends on a shorter-lived service (such as a `Scoped` database context). Because the singleton is never recreated, the scoped service stays alive far longer than intended—often resulting in concurrent access errors or stale data.

### Enabling Scope Validation

ASP.NET Core automatically enables scope validation in the `Development` environment, throwing an `InvalidOperationException` at startup if a singleton tries to resolve a scoped dependency. You can also enforce this explicitly:

```csharp
builder.Host.UseDefaultServiceProvider(options =>
{
    options.ValidateScopes = true;
    options.ValidateOnBuild = true;
});
```

Setting `ValidateOnBuild = true` verifies the entire dependency graph during startup rather than waiting for a specific endpoint to be hit in production.

### Resolving Scoped Work Inside Background Services

If you are running an `IHostedService` or `BackgroundService` (which acts as a singleton) and need to invoke a scoped repository, inject `IServiceScopeFactory` and create a fresh scope per unit of work:

```csharp
public sealed class IndexRefreshWorker(IServiceScopeFactory scopeFactory) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromMinutes(15));

        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            await using var scope = scopeFactory.CreateAsyncScope();
            var repository = scope.ServiceProvider.GetRequiredService<IArticleRepository>();
            await repository.RefreshSummaryCacheAsync(stoppingToken);
        }
    }
}
```

## Quick Checklist Before Registering a Service

1. **Does it hold per-request state or a database connection?** Register it as `Scoped`.
2. **Is it stateless, thread-safe, and expensive to allocate?** Register it as `Singleton`.
3. **Is it tiny, stateless, and safe to instantiate repeatedly?** Register it as `Transient`.
4. **Does a singleton need a scoped dependency?** Inject `IServiceScopeFactory` instead of the scoped service directly.

## Further Reading

- [Dependency Injection in .NET (Microsoft Learn)](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection)
- [Service Lifetimes in ASP.NET Core](https://learn.microsoft.com/en-us/dotnet/core/extensions/dependency-injection#service-lifetimes)
