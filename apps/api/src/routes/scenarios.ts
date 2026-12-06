import { Router, type IRouter, type Response } from "express";
import { pool } from "@workspace/db";
import { recordActivity } from "../lib/activity";
import { type AuthedRequest } from "../middlewares/auth";

const router: IRouter = Router();

const PROCEDURAL_SCENARIO_TEMPLATES = [
  {
    title: "Sudden formula memory blank during timed test",
    situation:
      "You are halfway through a timed exam section and need a core derivation formula, but your mind has drawn a total blank.",
    choices: [
      "Write down the units and work backwards from what you know",
      "Stare at the clock in growing terror",
      "Cross out the entire question and surrender the marks",
    ],
    feedback: {
      "Write down the units and work backwards from what you know":
        "Dimensional analysis and working backwards activates associational memory pathways, bypassing the mental block.",
      "Stare at the clock in growing terror":
        "Watching the timer triggers amygdala hijack, consuming working memory capacity.",
      "Cross out the entire question and surrender the marks":
        "Giving up prematurely prevents partial marking that often decides grade boundaries.",
    },
    xp: 15,
  },
  {
    title: "Exam room neighbor aggressively scribbling",
    situation:
      "The student sitting directly next to you is violently turning pages and asking for extra sheets 20 minutes in.",
    choices: [
      "Adjust your posture, look strictly at your own page, and remind yourself: 'Their pace is not my test'",
      "Rush through your answers to match their speed",
      "Assume they know 10x more than you and panic",
    ],
    feedback: {
      "Adjust your posture, look strictly at your own page, and remind yourself: 'Their pace is not my test'":
        "Tunnel vision on your own exam protocol prevents sensory contagion and careless errors.",
      "Rush through your answers to match their speed":
        "Rushing causes misread question prompts and unforced calculation errors.",
      "Assume they know 10x more than you and panic":
        "Volume of writing rarely correlates with scoring accuracy. Focus on precision.",
    },
    xp: 20,
  },
  {
    title: "Unexpected low score on a surprise quiz",
    situation:
      "Your professor unexpectedly returns graded quizzes and your score is in the bottom 25% of the class.",
    choices: [
      "Book 10 minutes in office hours to ask: 'What is the top conceptual mistake in my method?'",
      "Throw the quiz into the trash and complain about the grading",
      "Decide this professor hates you and skip the next 3 lectures",
    ],
    feedback: {
      "Book 10 minutes in office hours to ask: 'What is the top conceptual mistake in my method?'":
        "Surgical feedback seeking builds a growth mindset and signals academic seriousness to the faculty.",
      "Throw the quiz into the trash and complain about the grading":
        "Discarding error feedback guarantees the same errors will appear on the final exam.",
      "Decide this professor hates you and skip the next 3 lectures":
        "Avoidant absenteeism turns a minor quiz setback into course failure.",
    },
    xp: 20,
  },
  {
    title: "Intrusive imposter syndrome during a revision call",
    situation:
      "During a peer review session, other students are casually throwing around advanced acronyms you have never heard before.",
    choices: [
      "Ask: 'Could someone break down that acronym simply?' or note it down to look up later",
      "Silently nod along in shame while understanding nothing",
      "Abruptly disconnect from the call and spiral",
    ],
    feedback: {
      "Ask: 'Could someone break down that acronym simply?' or note it down to look up later":
        "Vocal curiosity removes the shame of not knowing. Often multiple silent peers will thank you for asking.",
      "Silently nod along in shame while understanding nothing":
        "Feigned comprehension leaves critical knowledge gaps unaddressed.",
      "Abruptly disconnect from the call and spiral":
        "Social isolation turns standard learning curves into existential crises.",
    },
    xp: 15,
  },
  {
    title: "Late evening fatigue vs remaining syllabus",
    situation:
      "It is 10:30 PM. You have two dense topics left. Your eyes burn and your concentration is slipping.",
    choices: [
      "Do a 15-minute high-yield skim, sleep a full 7 hours, and review with morning clarity",
      "Drink a double espresso and try to power through until 3 AM",
      "Stay awake scrolling on bed out of stress",
    ],
    feedback: {
      "Do a 15-minute high-yield skim, sleep a full 7 hours, and review with morning clarity":
        "Sleep spindles synthesize and consolidate memory traces. A rested brain executes 30% faster in exams.",
      "Drink a double espresso and try to power through until 3 AM":
        "Caffeine crashes disrupt sleep architecture, causing severe memory deficits tomorrow.",
      "Stay awake scrolling on bed out of stress":
        "Bed procrastination creates insomnia loops without advancing your preparation.",
    },
    xp: 20,
  },
];

async function getOrGenerateDynamicScenario(userId: number, forceNew: boolean = false) {
  if (!forceNew) {
    const uncompleted = await pool.query(
      `SELECT id, title, situation, choices, xp_reward AS "xpReward"
       FROM scenarios
       WHERE active = true AND id NOT IN (
         SELECT scenario_id FROM scenario_completions WHERE user_id = $1
       )
       ORDER BY RANDOM() LIMIT 1`,
      [userId],
    );
    if (uncompleted.rows.length > 0) {
      return uncompleted.rows[0];
    }
  }

  const apiKey = process.env.OPENAI_API_KEY || process.env.OPEN_API_KEY;
  if (apiKey) {
    try {
      const userContext = await pool.query(
        `SELECT u.preferred_name,
                (SELECT mood FROM check_ins WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1) AS mood,
                (SELECT subject FROM exams WHERE user_id = $1 ORDER BY exam_at NULLS LAST LIMIT 1) AS subject
         FROM users u WHERE u.id = $1`,
        [userId],
      );
      const studentName = userContext.rows[0]?.preferred_name || "student";
      const mood = userContext.rows[0]?.mood || "anxious";
      const subject = userContext.rows[0]?.subject || "Academics";

      const prompt = `You are an expert cognitive behavioral psychologist and exam performance coach.
Generate a brand-new, highly realistic, relatable micro-decision pressure practice scenario for a student named ${studentName} who feels ${mood} and studies ${subject}.
The scenario must present an acute real-world student dilemma (e.g. exam hall blank, procrastination loop, peer comparison, viva anxiety, memory freeze, test panic).
Output ONLY valid JSON matching this schema:
{
  "title": "Short descriptive title (3-6 words)",
  "situation": "Realistic 1-2 sentence description of the dilemma or pressure point",
  "choices": [
    "Constructive, self-regulated cognitive response",
    "Avoidant or emotional impulse response",
    "Compensatory overdrive or panic response"
  ],
  "feedback": {
    "Constructive, self-regulated cognitive response": "Insightful cognitive science explanation of why this choice calms the nervous system and builds mastery",
    "Avoidant or emotional impulse response": "Compassionate explanation of why avoidance prolongs anxiety and what helps instead",
    "Compensatory overdrive or panic response": "Explanation of why panic or overdrive drains cognitive stamina"
  },
  "xp": 20
}`;

      const aiRes = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.85,
          response_format: { type: "json_object" },
          messages: [{ role: "system", content: prompt }],
        }),
      });

      if (aiRes.ok) {
        const payload = (await aiRes.json()) as { choices?: Array<{ message?: { content?: string } }> };
        const rawJson = payload.choices?.[0]?.message?.content?.trim() || "";
        if (rawJson) {
          const parsed = JSON.parse(rawJson);
          if (parsed.title && parsed.situation && Array.isArray(parsed.choices) && parsed.feedback) {
            const inserted = await pool.query(
              `INSERT INTO scenarios (title, situation, choices, feedback_by_choice, xp_reward)
               VALUES ($1, $2, $3::jsonb, $4::jsonb, $5)
               RETURNING id, title, situation, choices, xp_reward AS "xpReward"`,
              [parsed.title, parsed.situation, JSON.stringify(parsed.choices), JSON.stringify(parsed.feedback), parsed.xp || 20],
            );
            return inserted.rows[0];
          }
        }
      }
    } catch (err) {
      console.warn("[Dynamic Scenario AI Generation Error]", err);
    }
  }

  const chosen = PROCEDURAL_SCENARIO_TEMPLATES[Math.floor(Math.random() * PROCEDURAL_SCENARIO_TEMPLATES.length)];
  const inserted = await pool.query(
    `INSERT INTO scenarios (title, situation, choices, feedback_by_choice, xp_reward)
     VALUES ($1, $2, $3::jsonb, $4::jsonb, $5)
     ON CONFLICT (title) DO UPDATE SET title = EXCLUDED.title
     RETURNING id, title, situation, choices, xp_reward AS "xpReward"`,
    [chosen.title, chosen.situation, JSON.stringify(chosen.choices), JSON.stringify(chosen.feedback), chosen.xp],
  );
  return inserted.rows[0];
}

router.post("/scenario-completions", async (req: AuthedRequest, res: Response) => {
  const scenarioId = Number(req.body.scenarioId);
  if (!scenarioId || isNaN(scenarioId)) {
    res.status(400).json({ message: "Invalid scenarioId" });
    return;
  }

  const scenario = await pool.query(
    `SELECT feedback_by_choice AS "feedbackByChoice", xp_reward AS "xpReward" FROM scenarios WHERE id = $1`,
    [scenarioId],
  );
  if (!scenario.rowCount) {
    res.status(404).json({ message: "Scenario not found" });
    return;
  }

  const fbMap = scenario.rows[0].feedbackByChoice || {};
  const choiceText = String(req.body.choice || "").trim();
  let feedback = fbMap[choiceText];
  if (!feedback) {
    const lowerChoice = choiceText.toLowerCase();
    for (const [k, v] of Object.entries(fbMap)) {
      if (k.trim().toLowerCase() === lowerChoice) {
        feedback = String(v);
        break;
      }
    }
  }
  if (!feedback) {
    feedback = "You noticed the pressure and made an intentional choice to protect your focus.";
  }

  const xp = Number(scenario.rows[0].xpReward || 15);
  const result = await pool.query(
    `INSERT INTO scenario_completions (user_id, scenario_id, choice, feedback, xp_earned)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, choice, feedback, xp_earned AS "xpEarned"`,
    [req.appUserId, scenarioId, choiceText, feedback, xp],
  );
  await recordActivity(req.appUserId, xp, 0, 0, 0, 1);
  res.status(201).json(result.rows[0]);
});

router.get("/scenarios/dynamic", async (req: AuthedRequest, res: Response) => {
  const forceNew = req.query.force === "true";
  const scenario = await getOrGenerateDynamicScenario(req.appUserId!, forceNew);
  res.json(scenario);
});

router.post("/scenarios/dynamic", async (req: AuthedRequest, res: Response) => {
  const scenario = await getOrGenerateDynamicScenario(req.appUserId!, true);
  res.json(scenario);
});

router.get("/scenarios/set", async (req: AuthedRequest, res: Response) => {
  const result = await pool.query(
    `SELECT id, title, situation, choices, xp_reward AS "xpReward"
     FROM scenarios
     WHERE active = true
     ORDER BY (CASE WHEN id IN (SELECT scenario_id FROM scenario_completions WHERE user_id = $1) THEN 1 ELSE 0 END), RANDOM()
     LIMIT 5`,
    [req.appUserId],
  );
  res.json(result.rows);
});

export default router;
