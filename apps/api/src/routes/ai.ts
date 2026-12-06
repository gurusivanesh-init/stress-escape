import { Router, type IRouter, type Response } from "express";
import { pool } from "@workspace/db";
import { type AuthedRequest } from "../middlewares/auth";

const router: IRouter = Router();

export interface XAIResponse {
  reply: string;
  emotion: string;
  strategy: string;
  explanation: string;
  suggestedAction?: {
    label: string;
    actionType:
      | "box-breathing"
      | "movement"
      | "games"
      | "music"
      | "study"
      | "peer"
      | "exam-mode"
      | "check-in"
      | "wellness";
    link: string;
  };
}

function generateEmpatheticResponse(
  text: string,
  context: {
    name: string;
    mood: string;
    tasks: string[];
    exam: any;
    memories: Array<{ key: string; value: string }>;
  },
  history: Array<{ role: string; content: string }> = [],
): XAIResponse {
  const lower = text.toLowerCase().trim();
  const name = context.name || "friend";
  const turnCount = history.length;

  if (
    /\b(work|plenty of work|too much work|lot of work|tasks|task|homework|study|studying|what to do|where to start|how to start|overwhelmed with work|backlog|to do|project|assignment|deadline|due|submit|submission|wont be able|won't be able|wont able|won't able|cannot complete|can't complete|wont finish|won't finish|running out of time|too late to finish|not going to make it|fail this project|not able to complete)\b/.test(
      lower,
    )
  ) {
    return {
      reply: `When you have plenty of work piled up, looking at the entire mountain causes instant paralysis, ${name}! Take one slow breath.\n\nLet's use the Rule of 1: pick just ONE small task and ignore the rest for the next 20 minutes. What is the single most urgent task on your plate right now? Let's start there! 🌱`,
      emotion: "Focused & Encouraging",
      strategy: "Micro-task Chunking & Working Memory Unloading",
      explanation:
        "Dividing overwhelming task loads into atomic 15-minute milestones lowers cognitive friction, mitigates prefrontal decision fatigue, and reactivates dopamine-driven momentum.",
      suggestedAction: { label: "⏱️ Open Task Focus List", actionType: "study", link: "/tasks" },
    };
  }

  if (
    /\b(breakup|broke up|broken heart|heartbroken|ex|dumped|crush|unrequited|cheated|cheating|dating|relationship|fell out of love|doesnt love me|doesn't love me|rejected me)\b/.test(
      lower,
    )
  ) {
    return {
      reply: `Heartbreak is one of the heaviest things to carry, ${name}. Please be deeply gentle with yourself right now—you don't have to 'just get over it' or pretend you're fine.\n\nTake it one moment at a time. What part of this is feeling hardest to sit with today? I'm right here listening. 💙`,
      emotion: "Tender Attunement & Compassionate Presence",
      strategy: "Attachment Neuro-Stabilization & Somatic Grief Processing",
      explanation:
        "Romantic rejection activates the dorsal anterior cingulate cortex (dACC)—the same matrix as physical pain. Conscious validation helps downregulate autonomic distress.",
      suggestedAction: { label: "🎧 Calming Ambient Soundscape", actionType: "music", link: "/music" },
    };
  }

  if (
    /\b(parents|mom|dad|mother|father|family|disappointment|disappointing|let them down|expectations|comparing me|yelled at me|argued with parents|family pressure|strict)\b/.test(
      lower,
    )
  ) {
    return {
      reply: `Carrying family expectations is an exhausting burden, ${name}. Take a slow breath: your worth as a human is not defined by anyone else's checklist, grades, or pressures.\n\nYou are doing the best you can in this moment. What happened that made this pressure flare up today? 🌱`,
      emotion: "Familial Pressure & Conditional Worth Burden",
      strategy: "Internal Worth Decoupling & Boundary Validation",
      explanation:
        "Parental criticism triggers the limbic attachment-threat alarm. Decoupling external evaluation from self-worth preserves prefrontal decision-making.",
      suggestedAction: { label: "🧘 Grounding Box Breathing", actionType: "box-breathing", link: "/wellness" },
    };
  }

  if (
    /\b(lonely|alone|nobody cares|no one cares|no friends|make friends|invisible|ignored|left out|isolated|nobody talks|no one talks|talks to me|in class|in school|in college|sit alone|sitting alone|lunch alone|no one speaks|silent in class|feel left out in class|classmate|classmates|empty room|disconnected|alien)\b/.test(
      lower,
    )
  ) {
    return {
      reply: `Feeling alone or invisible in class is genuinely painful, ${name}. Remember that most students are just as anxious and self-conscious, often mistaking quietness for wanting space.\n\nYou don't need to be loud to connect—even asking to borrow a pen or sharing a quick smile breaks that ice. What is your class setup like right now? 🌿`,
      emotion: "Social Exclusion & Relational Alienation",
      strategy: "Low-Stakes Social Micro-Engagement",
      explanation:
        "Initiating micro-reciprocity stimulates reciprocal altruism circuits, reducing perceived social threat without requiring high-vulnerability disclosure.",
      suggestedAction: { label: "👥 Join a Quiet Peer Pod", actionType: "peer", link: "/peer" },
    };
  }

  if (
    /\b(what's the point|whats the point|no purpose|empty|numb|meaningless|lost in life|why try|existential|dont care anymore|don't care anymore|hollow|robot)\b/.test(
      lower,
    )
  ) {
    return {
      reply: `When everything feels hollow or pointless, ${name}, that is usually your mind hitting an emergency pause because you have been running on empty for too long.\n\nYou don't need to solve your whole life today. Just resting and existing right now is more than enough. How is your body feeling in this moment? 🍃`,
      emotion: "Existential Fatigue & Emotional Numbness",
      strategy: "Somatic Grounding & Low-Demand Acceptance",
      explanation:
        "Prolonged stress pushes the nervous system into a hypo-arousal state. Tactile and sensory grounding helps gently re-engage emotional vitality.",
      suggestedAction: { label: "🎮 Play Zen Pebble Balance", actionType: "games", link: "/games" },
    };
  }

  if (
    /\b(hate myself|ugly|worthless|useless|loser|failure|failing at life|dumb|stupid|hate my body|hate my face|not good enough|inadequate|cant do anything right)\b/.test(
      lower,
    )
  ) {
    return {
      reply: `I hear how harshly your inner critic is talking to you right now, ${name}. But that voice isn't telling the truth—it's just anxiety speaking under immense pressure.\n\nIf a friend was struggling with this, you would treat them with kindness. Give yourself that same grace. What triggered this thought just now? 💙`,
      emotion: "Intense Shame & Self-Critical Spiral",
      strategy: "Compassion-Focused Threat De-escalation",
      explanation:
        "Consciously directing warm validation toward oneself stimulates oxytocin release, dampening amygdala alarm reactions.",
      suggestedAction: { label: "🧘 Compassionate Body Scan", actionType: "movement", link: "/wellness" },
    };
  }

  if (
    /\b(angry|mad|furious|pissed|unfair|betrayed|backstabbed|screaming|rage|hate them|disrespected|irritated|annoyed|punched)\b/.test(
      lower,
    )
  ) {
    return {
      reply: `Your anger makes total sense, ${name}. It's your internal boundary alarm telling you something was unfair or disrespectful.\n\nUnclench your jaw and let yourself exhale that heat. What happened? Tell me everything—I'm right here listening. 🔥`,
      emotion: "Righteous Anger & Sympathetic Hyper-Arousal",
      strategy: "Somatic Discharge & Boundary Clarification",
      explanation:
        "Anger triggers noradrenaline surge. Safely verbalizing and discharging motor tension allows the ventromedial PFC to regain balance.",
      suggestedAction: { label: "🧘 Quick Movement Stretch", actionType: "movement", link: "/wellness" },
    };
  }

  if (
    /\b(grief|passed away|died|miss them|lost someone|crying all day|tears|mourning|never see them|passed on|lost my dog|lost my cat|lost my pet)\b/.test(
      lower,
    )
  ) {
    return {
      reply: `I am holding gentle space for you, ${name}. Loss cuts so deep, and grief has no timeline or rules—whatever you are feeling right now is completely valid.\n\nYou don't have to be strong or hold back tears. Would you like to share a favorite memory of them, or just sit quietly together? 🕯️`,
      emotion: "Acute Grief & Bereavement Pain",
      strategy: "Dual-Process Bereavement Support",
      explanation:
        "Bereavement involves both loss-orientation and restoration-orientation. Providing unconditional presence allows neural synaptic grief processing.",
      suggestedAction: { label: "🎧 Soft Lofi Soundscape", actionType: "music", link: "/music" },
    };
  }

  if (
    /\b(anxious|anxiety|panic|freak|scared|crying|overwhelmed|stressed|pressure|shaking|heart racing|cant breathe|can't breathe|help me|so scared|freaking out)\b/.test(
      lower,
    )
  ) {
    return {
      reply: `Take a slow, gentle breath with me right now, ${name}. Put both feet flat on the floor and let your shoulders drop.\n\nYou are safe in this moment. Take two quick inhales through your nose, and let out a long, slow sigh through your mouth. What is one object you see near you? 🌿`,
      emotion: "Acute Sympathetic Panic & Hyper-Vigilance",
      strategy: "Physiological Sigh & Vagus Nerve Downregulation",
      explanation:
        "Two quick nasal inhales followed by a prolonged oral exhalation activates pulmonary stretch receptors to slow cardiac heart rate within 90 seconds.",
      suggestedAction: { label: "🧘 3-Min Box Breathing Reset", actionType: "box-breathing", link: "/wellness" },
    };
  }

  if (
    /\b(tired|exhaust|sleep|sleepy|drained|burnout|burnt out|headache|weak|faint|give up|no energy|cant think|brain fog)\b/.test(
      lower,
    )
  ) {
    return {
      reply: `Your body is telling you something loud and clear, ${name}: your energy tank is completely empty. Rest isn't a reward you have to earn—it's a biological necessity.\n\nGive yourself permission to pause and take a guilt-free break. How long has this exhaustion been piling up? 💤`,
      emotion: "Depleted Cognitive Bandwidth & Exhaustion",
      strategy: "Adenosine Clearance & Synaptic Homeostasis",
      explanation:
        "Restorative NSDR (non-sleep deep rest) or sleep clears adenosine and resets synaptic strength in the prefrontal cortex.",
      suggestedAction: { label: "🎧 Deep Rest Ambient Sounds", actionType: "music", link: "/music" },
    };
  }

  if (/\b(what is|how does|why do people|why do i feel|explain|tell me about|meaning of|science of|curious|how works)\b/.test(lower)) {
    return {
      reply: `That's a really interesting question, ${name}! Exploring "${text.slice(0, 50)}" connects deeply to how our minds seek meaning and navigate the world.\n\nWhat made this thought come to mind today? Let's explore it together! 🧠`,
      emotion: "Curiosity & Reflective Inquiry",
      strategy: "Affective Inquiry & Conceptual Integration",
      explanation:
        "Intellectual curiosity stimulates mesolimbic dopamine, converting ambiguous uncertainty into motivated cognitive exploration.",
      suggestedAction: { label: "🧠 Explore Mind Scenarios", actionType: "games", link: "/scenarios" },
    };
  }

  if (/\b(finished|done|completed|passed|yay|good|better|happy|relaxed|great|proud|awesome|solved|celebrate)\b/.test(lower)) {
    return {
      reply: `Yes! I am so happy for you, ${name}! 🎉 Take a second to really soak that in—you worked hard and got it done.\n\nCelebrating your wins trains your brain that your effort matters. What was the most satisfying part of finishing? ✨`,
      emotion: "Accomplishment & Positive Reinforcement",
      strategy: "Dopaminergic Habit Consolidation",
      explanation:
        "Acknowledging completions triggers dopamine in the nucleus accumbens, reinforcing neural resilience for future challenges.",
      suggestedAction: { label: "🏆 View XP & Achievements", actionType: "check-in", link: "/progress" },
    };
  }

  if (/\b(hi|hello|hey|yo|howdy|sup|good morning|good evening|good afternoon|how are you|who are you)\b/.test(lower)) {
    return {
      reply: `Hey ${name}! It is so good to see you today! 🌱 How is your day going so far, and how are you feeling right now?`,
      emotion: "Warm, Receptive & Welcoming",
      strategy: "Social Safety Engagement",
      explanation:
        "Warm, attuned greetings stimulate the social engagement system, lowering baseline tension and establishing collaborative trust.",
      suggestedAction: { label: "🎯 Daily Wellness Check-in", actionType: "check-in", link: "/check-in" },
    };
  }

  const conversationalParagraphs = [
    `I hear you, ${name}! Let's take a quick breath and take this one step at a time. What would help most right now—breaking it down, brainstorming, or just talking through it? 🌱`,
    `Thanks for sharing that with me, ${name}. You don't have to carry all of it on your own. Tell me a bit more about what's going on, and let's tackle it together! ✨`,
    `I'm right here with you, ${name}. When things feel swirling or unclear, taking it step by step helps untangle it. What's the main thing on your mind right now? 🌱`,
  ];

  return {
    reply: conversationalParagraphs[turnCount % conversationalParagraphs.length],
    emotion: "Attuned & Supportive",
    strategy: "Active Collaborative Listening",
    explanation:
      "Translating ambiguous emotional tension into dialogue downregulates distress and restores cognitive equilibrium.",
    suggestedAction: { label: "🧘 Mindful Breath Reset", actionType: "box-breathing", link: "/wellness" },
  };
}

router.get("/conversations", async (req: AuthedRequest, res: Response) => {
  const conv = await pool.query(
    `SELECT id FROM ai_conversations WHERE user_id = $1 ORDER BY updated_at DESC LIMIT 1`,
    [req.appUserId],
  );
  if (!conv.rowCount) {
    res.json({ id: null, messages: [] });
    return;
  }
  const convId = conv.rows[0].id;
  const messages = await pool.query(
    `SELECT role, content FROM session_messages WHERE conversation_id = $1 ORDER BY created_at ASC`,
    [convId],
  );
  res.json({ id: convId, messages: messages.rows });
});

router.post("/conversations/messages", async (req: AuthedRequest, res: Response) => {
  const text = String(req.body.content ?? "").trim();
  if (!text) {
    res.status(400).json({ message: "Message is required" });
    return;
  }

  let conversationId = Number(req.body.conversationId || 0);
  if (conversationId) {
    const owned = await pool.query(
      `SELECT id FROM ai_conversations WHERE id = $1::integer AND user_id = $2`,
      [conversationId, req.appUserId],
    );
    if (!owned.rowCount) conversationId = 0;
  }
  if (!conversationId) {
    const conversation = await pool.query(
      `INSERT INTO ai_conversations (user_id) VALUES ($1) RETURNING id`,
      [req.appUserId],
    );
    conversationId = conversation.rows[0].id;
  }

  await pool.query(
    `INSERT INTO session_messages (conversation_id, role, content) VALUES ($1, 'user', $2)`,
    [conversationId, text],
  );

  const context = await pool.query(
    `SELECT u.preferred_name AS name, p.ai_personalization AS personalization,
            COALESCE((SELECT mood FROM check_ins WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1), 'unknown') AS mood,
            COALESCE((SELECT json_agg(title) FROM tasks WHERE user_id = $1 AND status = 'todo'), '[]') AS tasks,
            COALESCE((SELECT row_to_json(e) FROM exams e WHERE e.user_id = $1 ORDER BY e.exam_at NULLS LAST LIMIT 1), NULL) AS exam,
            COALESCE((SELECT json_agg(json_build_object('key', memory_key, 'value', memory_value)) FROM ai_memory WHERE user_id = $1 AND approved = true), '[]') AS memories
     FROM users u JOIN user_preferences p ON p.user_id = u.id WHERE u.id = $1`,
    [req.appUserId],
  );

  const history = await pool.query(
    `SELECT role, content FROM session_messages WHERE conversation_id = $1 ORDER BY created_at DESC LIMIT 10`,
    [conversationId],
  );
  const orderedHistory = (history.rows || []).reverse();

  let xaiResult: XAIResponse | null = null;
  const openaiKey = process.env.OPENAI_API_KEY || process.env.OPEN_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;

  if ((groqKey || openaiKey) && context.rows[0]?.personalization !== false) {
    try {
      const systemPrompt = `You are Sprouty, a cute, warm, and helpful green companion for students.
You talk like a real, caring friend texting—short, sweet, genuinely helpful, and easy to read.

CRITICAL INSTRUCTIONS:
1. ALWAYS DIRECTLY ANSWER WHAT THE USER ASKED: If they ask about work, tasks, studying, emotions, or everyday life, answer their specific question directly! Never give disconnected generic therapy speeches.
2. UNDER 50 WORDS: Keep your reply under 45-50 words total (maximum 2 or 3 short, friendly sentences).
3. NO ESSAYS OR NEUROSCIENCE JARGON IN CHAT: Do NOT write long paragraphs. Speak warmly and practically. Put all cognitive science strictly inside the "explanation" JSON field.
4. suggestedAction: link should be one of our app pages: /study, /tasks, /games, /wellness, /music, /sparks, or /peer.

Output ONLY valid JSON matching this schema:
{
  "reply": "Warm, direct 2-sentence response answering what they asked under 50 words total",
  "emotion": "Short emotion label",
  "strategy": "Short strategy name",
  "explanation": "Scientific explanation of cognitive mechanism (Explainable AI)",
  "suggestedAction": {
    "label": "Short comforting action label with emoji",
    "actionType": "link",
    "link": "/study"
  }
} `;

      const endpoint = groqKey
        ? "https://api.groq.com/openai/v1/chat/completions"
        : "https://api.openai.com/v1/chat/completions";
      const apiKeyToUse = groqKey || openaiKey;
      const modelToUse = groqKey ? "openai/gpt-oss-20b" : "gpt-4o-mini";

      const completion = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKeyToUse}`,
        },
        body: JSON.stringify({
          model: modelToUse,
          temperature: 0.6,
          response_format: { type: "json_object" },
          max_tokens: 800,
          messages: [
            { role: "system", content: systemPrompt },
            ...orderedHistory.slice(-3).map((m: { role: string; content: string }) => ({
              role: m.role === "assistant" ? "assistant" : "user",
              content: m.role === "assistant" ? m.content.slice(0, 100) : m.content,
            })),
          ],
        }),
      });

      if (completion.ok) {
        const payload = (await completion.json()) as { choices?: Array<{ message?: { content?: string } }> };
        const rawJson = payload.choices?.[0]?.message?.content?.trim() || "";
        if (rawJson) {
          const parsed = JSON.parse(rawJson) as XAIResponse;
          if (parsed.reply && parsed.emotion && parsed.explanation) {
            if (parsed.suggestedAction && (!parsed.suggestedAction.link || !parsed.suggestedAction.link.startsWith("/"))) {
              parsed.suggestedAction.link = "/wellness";
            }
            xaiResult = parsed;
          }
        }
      }
    } catch (err) {
      console.warn("[Sprouty LLM Exception]", err);
    }
  }

  if (!xaiResult) {
    xaiResult = generateEmpatheticResponse(
      text,
      {
        name: context.rows[0]?.name || "",
        mood: context.rows[0]?.mood || "unknown",
        tasks: context.rows[0]?.tasks || [],
        exam: context.rows[0]?.exam || null,
        memories: context.rows[0]?.memories || [],
      },
      orderedHistory,
    );
  }

  await pool.query(
    `INSERT INTO session_messages (conversation_id, role, content) VALUES ($1, 'assistant', $2)`,
    [conversationId, xaiResult.reply],
  );
  await pool.query(`UPDATE ai_conversations SET updated_at = NOW() WHERE id = $1`, [conversationId]);

  res.status(201).json({
    id: conversationId,
    role: "assistant",
    content: xaiResult.reply,
    emotion: xaiResult.emotion,
    strategy: xaiResult.strategy,
    explanation: xaiResult.explanation,
    suggestedAction: xaiResult.suggestedAction,
  });
});

router.delete("/conversations", async (req: AuthedRequest, res: Response) => {
  await pool.query(`DELETE FROM ai_conversations WHERE user_id = $1`, [req.appUserId]);
  res.status(204).end();
});

router.post("/memory", async (req: AuthedRequest, res: Response) => {
  const key = String(req.body.key ?? "").trim().slice(0, 80);
  const value = String(req.body.value ?? "").trim().slice(0, 300);
  if (!key || !value) {
    res.status(400).json({ message: "Memory key and value are required" });
    return;
  }

  const result = await pool.query(
    `INSERT INTO ai_memory (user_id, memory_key, memory_value, approved) VALUES ($1, $2, $3, $4) ON CONFLICT (user_id, memory_key) DO UPDATE SET memory_value = EXCLUDED.memory_value, approved = EXCLUDED.approved RETURNING id, memory_key AS "key", memory_value AS value, approved`,
    [req.appUserId, key, value, Boolean(req.body.approved)],
  );
  res.status(201).json(result.rows[0]);
});

router.delete("/memory/:id", async (req: AuthedRequest, res: Response) => {
  await pool.query(`DELETE FROM ai_memory WHERE id = $1::integer AND user_id = $2`, [req.params.id, req.appUserId]);
  res.status(204).end();
});

router.delete("/memory", async (req: AuthedRequest, res: Response) => {
  await pool.query(`DELETE FROM ai_memory WHERE user_id = $1`, [req.appUserId]);
  res.status(204).end();
});

export default router;
