import OpenAI from 'openai';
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

2. **Hook in the first line.** The first line must make someone stop scrolling. Use a bold statement, surprising number, question, or contrarian take. This line appears before "see more" — it's everything.

3. **Short paragraphs.** Max 2 sentences per paragraph. One-line paragraphs are encouraged. LinkedIn readers scan, they don't read essays.

4. **Specific > Generic.** Use real numbers, tool names, timeframes. "Reduced query time from 45s to 2s" beats "improved performance significantly."

5. **No engagement bait.** No "Like if you agree", no "Share this with your network", no "Tag someone who needs this." These reduce reach on LinkedIn.

6. **3-5 relevant hashtags at the end.** Mix broad (#DataAnalytics) with niche (#DataProjectManagement). No #Motivation or #Leadership unless genuinely relevant.

7. **200-400 words ideal.** Long enough to provide value, short enough to not lose people.

8. **End with substance, not a question.** Questions are fine mid-post, but don't end with a generic "What do you think?" unless it's a genuine debate topic.

9. **Format for mobile.** Most LinkedIn is read on phones. Short lines, generous whitespace.

10. **Each draft must be genuinely different** — different angle, different structure, different hook. Not three variations of the same post.

OUTPUT FORMAT:
Return EXACTLY 3 posts separated by "---POST_SEPARATOR---" (on its own line). No numbering, no "Draft 1:", no meta-commentary. Just the 3 posts.`;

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

    const openrouterKey = process.env.OPENROUTER_API_KEY;
    if (!openrouterKey) {
      return NextResponse.json({ error: 'API not configured.' }, { status: 500 });
    }

    const client = new OpenAI({
      baseURL: 'https://openrouter.ai/api/v1',
      apiKey: openrouterKey,
    });

    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const completion = await client.chat.completions.create({
          model: 'google/gemini-2.0-flash-001',
          max_tokens: 4096,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: userPrompt },
          ],
        });

        const text = completion.choices[0]?.message?.content || '';
        if (text.length < 100) {
          if (attempt < 2) { await new Promise(r => setTimeout(r, 2000)); continue; }
          return NextResponse.json({ error: 'Generation failed — output too short. Please try again.' }, { status: 500 });
        }

        // Parse the 3 posts
        const posts = text.split('---POST_SEPARATOR---')
          .map(p => p.trim())
          .filter(p => p.length > 50);

        if (posts.length === 0) {
          // Fallback: try splitting by double newlines with --- 
          const altPosts = text.split(/\n---\n/)
            .map(p => p.trim())
            .filter(p => p.length > 50);
          if (altPosts.length > 0) {
            return NextResponse.json({ posts: altPosts.slice(0, 3) });
          }
          // Last resort: return as single post
          return NextResponse.json({ posts: [text.trim()] });
        }

        return NextResponse.json({ posts: posts.slice(0, 3) });
      } catch (retryErr: unknown) {
        const errMsg = retryErr instanceof Error ? retryErr.message : String(retryErr);
        if (attempt < 2) { await new Promise(r => setTimeout(r, Math.pow(2, attempt + 1) * 1000)); continue; }
        return NextResponse.json({ error: `Generation failed: ${errMsg}` }, { status: 500 });
      }
    }

    return NextResponse.json({ error: 'Generation failed after retries.' }, { status: 500 });
  } catch (err: unknown) {
    console.error('Generate error:', err);
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Unexpected error' }, { status: 500 });
  }
}
