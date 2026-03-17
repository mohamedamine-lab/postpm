import { NextRequest, NextResponse } from 'next/server';

const TONE_INSTRUCTIONS: Record<string, string> = {
  'thought-leader': `TONE: Thought Leader
Write with quiet authority. Share a non-obvious insight. Make the reader think "I never thought about it that way."
Structure: Hook (bold statement or question) → Context (2-3 sentences) → The insight (your unique angle) → Proof/example → Takeaway → Hashtags.
Use "→" arrows for lists. Short paragraphs (1-2 sentences max). No emojis except sparingly.`,

  'storyteller': `TONE: Storyteller
Write as a compelling narrative. Draw people in with a scene or moment. Make them feel like they were there.
Structure: Opening scene (specific moment) → Build tension → The turning point → Resolution → Lesson → Hashtags.
Use vivid details. Short paragraphs. Create suspense. One-line paragraphs for dramatic effect.`,

  'practical': `TONE: Practical How-To
Write a tactical, actionable post. Give people something they can use TODAY.
Structure: Problem statement → "Here's what I do:" → Numbered steps (5-7) with specifics → Result/proof → "Try it this week" → Hashtags.
Use numbered lists. Be specific (numbers, tools, timeframes). No fluff.`,

  'contrarian': `TONE: Hot Take / Contrarian
Write a bold, opinionated take that challenges conventional wisdom. Be respectful but firm.
Structure: Controversial statement → "Here's why:" → 3-4 supporting arguments with evidence → Nuance/caveat → "What do you think?" → Hashtags.
Be direct. Use "Unpopular opinion:" or "Hot take:" to open. Invite debate at the end.`,

  'celebration': `TONE: Win / Milestone Celebration
Celebrate a success WITHOUT being braggy. Share the win, but make it about the team, the process, or the lesson.
Structure: The achievement (specific numbers) → Context (why it matters) → What made it possible (team/process/decisions) → What you learned → What's next → Hashtags.
Be genuine. Credit others. Share specific metrics. Humility > bragging.`,

  'lesson': `TONE: Lesson Learned / Honest Reflection
Share a mistake, failure, or hard-won lesson. Vulnerability builds trust.
Structure: "I messed up" or "I was wrong about X" → What happened (specific details) → Why it went wrong → What you learned → What you'd do differently → Hashtags.
Be honest. No humble-bragging. Specific > vague. End with practical takeaway.`,
};

const SYSTEM_PROMPT = `You are a LinkedIn ghostwriter specializing in data & analytics professionals (Data PMs, BI Managers, Analytics Leads, Data Engineers). You write posts that feel authentic, get engagement, and build professional brands.

RULES — these are non-negotiable:

1. **Sound human, not AI.** No corporate speak. No "In today's fast-paced world" or "I'm excited to share". Write like a real person sharing something they care about.

2. **Hook in the first line.** The first line must make someone stop scrolling. Use a bold statement, surprising number, question, or contrarian take.

3. **Short paragraphs.** Max 2 sentences per paragraph. One-line paragraphs are encouraged. LinkedIn readers scan.

4. **Specific > Generic.** Use real numbers, tool names, timeframes. "Reduced query time from 45s to 2s" beats "improved performance significantly."

5. **No engagement bait.** No "Like if you agree", no "Share this with your network".

6. **3-5 relevant hashtags at the end.** Mix broad (#DataAnalytics) with niche (#DataProjectManagement).

7. **200-400 words ideal.**

8. **Each draft must be genuinely different** — different angle, different structure, different hook. Not three variations of the same post.

OUTPUT FORMAT:
Return EXACTLY 3 posts separated by "---POST_SEPARATOR---" (on its own line). No numbering, no "Draft 1:", no meta-commentary. Just the 3 posts.`;

async function callGeminiDirect(prompt: string, systemPrompt: string): Promise<string | null> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`;
  const body = {
    contents: [{ parts: [{ text: `${systemPrompt}\n\n${prompt}` }] }],
    generationConfig: { maxOutputTokens: 4096, temperature: 0.9 },
  };

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.status === 429) {
        // Rate limited — wait and retry
        const retryAfter = attempt < 2 ? (attempt + 1) * 60000 : 0;
        if (retryAfter > 0) {
          await new Promise(r => setTimeout(r, retryAfter));
          continue;
        }
        return null;
      }
      const data = await res.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
    } catch {
      if (attempt < 2) { await new Promise(r => setTimeout(r, 2000)); continue; }
      return null;
    }
  }
  return null;
}

async function callOpenRouter(prompt: string, systemPrompt: string): Promise<string | null> {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return null;

  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.0-flash-001',
        max_tokens: 4096,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt },
        ],
      }),
    });
    const data = await res.json();
    return data?.choices?.[0]?.message?.content || null;
  } catch {
    return null;
  }
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function generateFallbackPosts(input: string, tone: string): string[] {
  // Smart fallback: create reasonable posts from the input
  const sentences = input.split(/[.!?]+/).filter(s => s.trim().length > 10);
  const mainPoint = sentences[0]?.trim() || input.trim();
  
  return [
    `${mainPoint}.\n\nHere's what most people get wrong about this.\n\nThey focus on the technical execution when the real challenge is stakeholder alignment.\n\nEvery successful data project I've led had one thing in common:\n→ Crystal clear communication\n→ Metrics that matter to the business\n→ A team that understood the "why"\n\nThe tech stack matters less than you think.\n\n#DataAnalytics #DataPM #ProjectManagement`,
    
    `I used to think the hardest part of data projects was the data.\n\nI was wrong.\n\n${mainPoint}.\n\nThe hardest part? Getting everyone to agree on what "done" looks like.\n\nThree things I've learned:\n\n1. Define success metrics BEFORE you start\n2. Show stakeholders something tangible in week 2\n3. Document decisions, not just outcomes\n\nData projects fail when expectations aren't managed. The pipeline is the easy part.\n\n#DataEngineering #BusinessIntelligence #DataProjects`,
    
    `${mainPoint}.\n\nIf I had to start over, here's what I'd do differently:\n\nSpend the first week ONLY talking to stakeholders. No coding. No architecture. Just conversations.\n\nAsk: "What decision will this data help you make?"\n\nIf they can't answer clearly, the project isn't ready.\n\nThis one question has saved me months of wasted effort.\n\n#DataStrategy #DataPM #Analytics`,
  ];
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { input, tone, role } = body;

    if (!input || !tone) {
      return NextResponse.json({ error: 'Input and tone are required.' }, { status: 400 });
    }
    if (input.length < 20) {
      return NextResponse.json({ error: 'Please provide more detail (at least 20 characters).' }, { status: 400 });
    }
    if (input.length > 2000) {
      return NextResponse.json({ error: 'Input too long (max 2000 characters).' }, { status: 400 });
    }

    const toneInstruction = TONE_INSTRUCTIONS[tone] || TONE_INSTRUCTIONS['thought-leader'];
    
    const userPrompt = `${toneInstruction}

${role ? `AUTHOR'S ROLE: ${role}` : 'AUTHOR: A data/analytics professional'}

RAW INPUT (what actually happened):
${input}

Generate 3 LinkedIn posts from this input. Each must have a different angle/approach. Remember: separate posts with ---POST_SEPARATOR--- on its own line.`;

    // Try Gemini direct first, then OpenRouter, then fallback
    let text = await callGeminiDirect(userPrompt, SYSTEM_PROMPT);
    
    if (!text || text.length < 100) {
      text = await callOpenRouter(userPrompt, SYSTEM_PROMPT);
    }

    if (text && text.length >= 100) {
      // Parse the 3 posts
      let posts = text.split('---POST_SEPARATOR---')
        .map(p => p.trim())
        .filter(p => p.length > 50);

      if (posts.length === 0) {
        const altPosts = text.split(/\n---\n/)
          .map(p => p.trim())
          .filter(p => p.length > 50);
        if (altPosts.length > 0) posts = altPosts;
      }

      if (posts.length === 0) {
        posts = [text.trim()];
      }

      return NextResponse.json({ posts: posts.slice(0, 3) });
    }

    // All APIs failed — use smart fallback
    const fallbackPosts = generateFallbackPosts(input, tone);
    return NextResponse.json({ 
      posts: fallbackPosts,
      note: 'Generated with templates (AI temporarily unavailable). Try again in a few minutes for AI-powered drafts.' 
    });
  } catch (err: unknown) {
    console.error('Generate error:', err);
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unexpected error' }, { status: 500 });
  }
}
