---
title: "Practical Patterns for Retrieval-Augmented Generation (RAG) Systems"
slug: "practical-rag-architecture-with-llms"
excerpt: "Notes on chunking strategies, hybrid retrieval, grounding prompts, and lightweight evaluation loops when building reliable LLM-assisted search workflows."
date: "2026-11-12"
categories:
  - "AI & LLMs"
  - "Software Engineering"
tags:
  - "RAG"
  - "LLMs"
  - "Embeddings"
  - "Evaluation"
  - "Sample"
featured: true
draft: false
coverImage: "/assets/images/cover-ai-llm.jpg"
coverAlt: "Dark smoked optical lenses and carbon lattice refracting a fine crimson light beam"
---

> **Sample Article Notice:** This is placeholder technical content demonstrating an AI & LLMs engineering note. Replace it with your own articles anytime through Pages CMS.

Large Language Models excel at synthesizing prose, explaining concepts, and transforming structured information, but they cannot natively know about private documentation or freshly updated technical specifications. **Retrieval-Augmented Generation (RAG)** bridges that gap by fetching relevant context at query time and supplying it directly in the prompt.

In practice, the difference between a fragile prototype and a genuinely useful RAG workflow rarely comes down to model size alone—it comes down to **retrieval quality** and **evaluation discipline**.

## Why Chunking Strategy Matters

Splitting documents purely by fixed character counts often slices right through code examples, tables, or section headings. Structure-aware chunking preserves semantic boundaries:

- Split first on Markdown headings (`##`, `###`) so each chunk inherits its section title.
- Keep code blocks intact wherever possible instead of splitting mid-function.
- Store lightweight metadata alongside every chunk: `sourceUrl`, `sectionTitle`, and `updatedAt`.

### Example Metadata Schema for Indexed Chunks

```json
{
  "chunkId": "docs-auth-04",
  "documentTitle": "OAuth 2.0 Token Refresh Guide",
  "sectionHeading": "Handling Rotating Refresh Tokens",
  "sourcePath": "/docs/security/oauth-refresh.md",
  "tokenCount": 312
}
```

## Hybrid Search Beats Pure Vector Search

Semantic embeddings are great at matching paraphrases (*"how do I keep sessions alive?"* matching *"token renewal"*), yet they can struggle with exact identifiers, error codes (`ERR_CONNECTION_REFUSED`), or API method names.

Combining **lexical search (BM25)** with **dense vector similarity** via Reciprocal Rank Fusion (RRF) consistently improves top-k recall:

```typescript
interface RankedDoc {
  id: string;
  score: number;
}

export function reciprocalRankFusion(
  rankings: RankedDoc[][],
  k = 60
): RankedDoc[] {
  const fused = new Map<string, number>();

  for (const list of rankings) {
    list.forEach((item, index) => {
      const contribution = 1 / (k + index + 1);
      fused.set(item.id, (fused.get(item.id) ?? 0) + contribution);
    });
  }

  return Array.from(fused.entries())
    .map(([id, score]) => ({ id, score }))
    .sort((a, b) => b.score - a.score);
}
```

## Measuring Quality Before Tuning Prompts

Before tweaking system instructions, assemble a small golden evaluation set of 25–50 real questions paired with the exact source documents that contain the answer. Track three concrete signals:

| Metric | What It Measures | Failure Mode It Catches |
| --- | --- | --- |
| **Context Recall@K** | Did retrieval include the right source chunk? | Chunking or embedding misses |
| **Groundedness** | Are claims supported by the retrieved context? | Unsupported extrapolation |
| **Citation Accuracy** | Do references point to the matching source? | Mismatched or broken attributions |

> Good retrieval makes prompt engineering dramatically simpler. When the top three retrieved passages contain the exact answer, even compact models produce clear, faithful responses.

## Closing Thoughts

Start with clean document ingestion, inspect the actual retrieved chunks for failing queries, and build a repeatable evaluation script early. Most retrieval bottlenecks become obvious the moment you look closely at what is being fed into the context window.
