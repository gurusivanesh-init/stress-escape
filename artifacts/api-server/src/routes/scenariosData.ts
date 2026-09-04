export interface ScenarioSeed {
  title: string;
  situation: string;
  choices: string[];
  feedback: Record<string, string>;
  xp: number;
}

export const fullFiftyScenarios: ScenarioSeed[] = [
  {
    title: "The group chat spikes",
    situation: "A classmate says the exam is ridiculously hard and everyone starts panicking and comparing notes.",
    choices: ["Mute the chat and return to one topic", "Keep scrolling for reassurance", "Ask what one concept feels unclear"],
    feedback: {
      "Mute the chat and return to one topic": "A boundary protects your focus. Comparison is an energy drain—one topic at a time is enough.",
      "Keep scrolling for reassurance": "Reassurance-seeking often fuels more anxiety. Step away and anchor yourself in one concrete action.",
      "Ask what one concept feels unclear": "Turning collective panic into a constructive question brings everyone down to earth."
    },
    xp: 15
  },
  {
    title: "The 4-hour procrastination spiral",
    situation: "You sat down at 2 PM to study, but it is now 6 PM and you have spent hours on your phone. You feel guilty and behind.",
    choices: ["Start with a 10-minute micro-session right now", "Give up for today and promise to wake up at 5 AM", "Try to cram for 6 hours straight tonight without breaks"],
    feedback: {
      "Start with a 10-minute micro-session right now": "Perfect. A 10-minute micro-start breaks the shame loop and restores momentum without burnout.",
      "Give up for today and promise to wake up at 5 AM": "Unrealistic revenge promises usually fail and increase tomorrow's anxiety. 10 minutes today is better.",
      "Try to cram for 6 hours straight tonight without breaks": "Compensatory overdrive leads to exhaustion. Short, paced sessions retain significantly more."
    },
    xp: 15
  },
  {
    title: "Night before the final exam",
    situation: "It is 11 PM. You have 3 topics left unread. You are debating pulling an all-nighter vs going to sleep.",
    choices: ["Review high-yield summaries for 30 min then sleep 7 hours", "Pull an all-nighter with energy drinks", "Panic and skim everything at 2x speed until 4 AM"],
    feedback: {
      "Review high-yield summaries for 30 min then sleep 7 hours": "Research shows sleep is when memory consolidation happens. A rested brain with 80% prep outperforms a sleep-deprived one with 95%.",
      "Pull an all-nighter with energy drinks": "All-nighters drop cognitive function by up to 40% and cause brain fog during exam recall.",
      "Panic and skim everything at 2x speed until 4 AM": "Frantic skimming without retention increases test anxiety without improving score."
    },
    xp: 20
  },
  {
    title: "The confusing practice test",
    situation: "You just scored 40% on a sample paper and you feel like an imposter who will definitely fail.",
    choices: ["Review the 3 most common error types to fix gaps", "Conclude you are not cut out for this subject", "Immediately retake the whole test in panic"],
    feedback: {
      "Review the 3 most common error types to fix gaps": "Mistakes on practice tests are free diagnostic data, not a verdict on your intelligence.",
      "Conclude you are not cut out for this subject": "Imposter syndrome talks loudly when practice gets difficult. Separate emotion from ability.",
      "Immediately retake the whole test in panic": "Retaking without diagnosing mistakes repeats errors. Analyze the gaps first."
    },
    xp: 15
  },
  {
    title: "Group project teammate goes silent",
    situation: "A team member hasn't responded in 48 hours and the deadline is in 2 days. The workload is uneven.",
    choices: ["Send a polite checkpoint message with clear assigned parts", "Do their entire portion in anger without telling anyone", "Ignore it and hope the teacher notices on submission day"],
    feedback: {
      "Send a polite checkpoint message with clear assigned parts": "Clear, documented boundaries and transparent communication keep projects moving smoothly.",
      "Do their entire portion in anger without telling anyone": "Silently carrying others' load leads to resentment and exhaustion.",
      "Ignore it and hope the teacher notices on submission day": "Proactive clarity protects your grade and spares last-minute panic."
    },
    xp: 15
  },
  {
    title: "Sudden mental freeze on Question 3",
    situation: "You open the exam booklet, read question 3, and your mind goes completely blank. Your pulse starts racing.",
    choices: ["Take 3 physiological sighs, skip to an easy question, and return later", "Keep staring at question 3 until panic takes over", "Give up and write random sentences to fill lines"],
    feedback: {
      "Take 3 physiological sighs, skip to an easy question, and return later": "The physiological sigh downregulates sympathetic nervous overdrive. Answering an easier question first re-engages the prefrontal cortex.",
      "Keep staring at question 3 until panic takes over": "Fixating on a memory block increases cortisol, deepening the mental freeze.",
      "Give up and write random sentences to fill lines": "Panic-writing wastes valuable energy. Step away mentally for 60 seconds to reset your working memory."
    },
    xp: 20
  },
  {
    title: "Classmate claims they finished the syllabus 3 times",
    situation: "Right before entering the exam room, a classmate loudly boasts that they've revised the whole syllabus 3 times and solved all past 10 years papers.",
    choices: ["Put headphones on or walk to the water fountain to protect your headspace", "Interrogate them on which topics they studied and panic", "Doubt everything you prepared and start frantically skimming new notes"],
    feedback: {
      "Put headphones on or walk to the water fountain to protect your headspace": "Protecting your emotional boundary prevents comparison contagion. You only need your own prepared strategy.",
      "Interrogate them on which topics they studied and panic": "Feeding other people's performance anxiety spikes your adrenaline without adding any knowledge.",
      "Doubt everything you prepared and start frantically skimming new notes": "Last-minute frantic reading interferes with short-term recall and introduces doubt."
    },
    xp: 15
  },
  {
    title: "Waking up 45 minutes late on test morning",
    situation: "Your alarm didn't ring and you wake up 45 minutes late. You have exactly 25 minutes before you need to leave the house.",
    choices: ["Focus strictly on essentials: drink water, grab ID/pens, and leave calmly", "Start screaming, skip breakfast, and rush out without your exam kit", "Decide the day is ruined and stay in bed"],
    feedback: {
      "Focus strictly on essentials: drink water, grab ID/pens, and leave calmly": "Calm triage gets you to the hall safely with baseline hydration and required materials.",
      "Start screaming, skip breakfast, and rush out without your exam kit": "Panicking while rushing causes forgotten hall tickets and physical shakes.",
      "Decide the day is ruined and stay in bed": "Catastrophizing early errors robs you of your preparation. Showing up still wins you the points."
    },
    xp: 20
  },
  {
    title: "Overwhelming 7-subject study backlog",
    situation: "Midterms are next week, but you are behind on 7 different chapters across multiple subjects. You feel paralyzed where to start.",
    choices: ["Pick the single highest-yield topic and run a 25-minute Pomodoro", "Spend 3 hours making a color-coded schedule without studying a single page", "Switch between all 7 subjects every 5 minutes"],
    feedback: {
      "Pick the single highest-yield topic and run a 25-minute Pomodoro": "Action produces clarity. Finishing one concrete unit dissolves the paralysis.",
      "Spend 3 hours making a color-coded schedule without studying a single page": "Productive procrastination feels like work, but only actual reading moves the needle.",
      "Switch between all 7 subjects every 5 minutes": "Rapid context switching induces cognitive fatigue and leaves all topics half-understood."
    },
    xp: 15
  },
  {
    title: "The Viva / Oral examiner asks an unfamiliar question",
    situation: "During your viva or oral interview, the professor asks a concept you have never encountered before.",
    choices: ["Acknowledge you haven't studied that specific theory, but reason through related fundamentals", "Bluff and make up a fake definition with confidence", "Freeze up and say nothing for an uncomfortable 2 minutes"],
    feedback: {
      "Acknowledge you haven't studied that specific theory, but reason through related fundamentals": "Professors respect intellectual honesty and the ability to think critically from first principles.",
      "Bluff and make up a fake definition with confidence": "Examiners instantly spot bluffing, which damages credibility.",
      "Freeze up and say nothing for an uncomfortable 2 minutes": "Silence feels painful. Vocalizing your reasoning shows cognitive engagement."
    },
    xp: 20
  },
  {
    title: "Family asking for top rank over dinner",
    situation: "During dinner, family members ask how you're going to score 95%+ and compare you to an overachieving cousin.",
    choices: ["Politely say 'I am focusing on daily preparation rather than percentages right now'", "Get defensive and argue about how unfair the comparison is", "Internalize the guilt and stay up all night out of fear"],
    feedback: {
      "Politely say 'I am focusing on daily preparation rather than percentages right now'": "Process-oriented boundaries decouple your self-esteem from external pressure.",
      "Get defensive and argue about how unfair the comparison is": "Emotional arguments burn the mental energy you need for tomorrow's study session.",
      "Internalize the guilt and stay up all night out of fear": "Fear-based cramming leads to sleep deficits and poor cognitive retention."
    },
    xp: 15
  },
  {
    title: "The 2-hour phone notification rabbit hole",
    situation: "You picked up your phone to check a formula and ended up scrolling Reels/TikTok for 90 minutes. You feel intense self-disappointment.",
    choices: ["Put the phone in another room, take 3 deep breaths, and open the notebook for 15 minutes", "Beat yourself up mentally and declare the whole evening wasted", "Keep scrolling because 'today is already ruined anyway'"],
    feedback: {
      "Put the phone in another room, take 3 deep breaths, and open the notebook for 15 minutes": "Physical friction (phone in another room) combined with self-compassion resets dopamine baseline.",
      "Beat yourself up mentally and declare the whole evening wasted": "Guilt spirals drain more executive function than the actual lost time.",
      "Keep scrolling because 'today is already ruined anyway'": "The 'what-the-hell' effect turns a small slip into total collapse. Break the loop immediately."
    },
    xp: 15
  },
  {
    title: "Pre-exam heart racing and trembling hands",
    situation: "Ten minutes before the question papers are distributed, your hands start shaking and your heart beats rapidly against your ribs.",
    choices: ["Do 4 counts box breathing and tell yourself 'My body is energized to focus'", "Try to force your heartbeat to slow down while thinking about failing", "Run to the restroom and splash water frantically on your face"],
    feedback: {
      "Do 4 counts box breathing and tell yourself 'My body is energized to focus'": "Reappraising anxiety as excitement/alertness reduces amygdala reactivity and improves performance.",
      "Try to force your heartbeat to slow down while thinking about failing": "Fighting physiological arousal with panic thoughts triggers a feedback loop.",
      "Run to the restroom and splash water frantically on your face": "Rushing around increases physical agitation right before seated stillness."
    },
    xp: 20
  },
  {
    title: "Perfectionist loop over aesthetics of study notes",
    situation: "You spent 90 minutes highlighting, drawing diagrams, and rewriting titles, but you haven't actually tested your recall on the material.",
    choices: ["Close the notebook and test yourself on 5 key questions from memory", "Spend another hour choosing the perfect colored pens", "Delete the notes and start over"],
    feedback: {
      "Close the notebook and test yourself on 5 key questions from memory": "Active recall produces 50%+ higher memory retention than passive aesthetic re-reading.",
      "Spend another hour choosing the perfect colored pens": "Aesthetic perfectionism is cognitive avoidance masquerading as diligence.",
      "Delete the notes and start over": "Perfectionist restarts prevent content mastery."
    },
    xp: 15
  },
  {
    title: "Post-exam 'Question 5 was answer B!' hallway argument",
    situation: "Right after leaving the exam hall, classmates are furiously debating Question 5. You realize you answered differently.",
    choices: ["Politely exit the conversation, pack your bag, and avoid checking answer keys until finals finish", "Stand there for 30 minutes arguing and checking textbook pages in dread", "Assume your whole paper is failed and lose motivation for tomorrow's exam"],
    feedback: {
      "Politely exit the conversation, pack your bag, and avoid checking answer keys until finals finish": "Post-exam post-mortems cannot change the submitted paper but can severely ruin stamina for the next exam.",
      "Stand there for 30 minutes arguing and checking textbook pages in dread": "Hallway debates are inaccurate and cause acute cortisol spikes without remedy.",
      "Assume your whole paper is failed and lose motivation for tomorrow's exam": "Catastrophizing one question compromises the remaining exams where points are still on the table."
    },
    xp: 15
  },
  {
    title: "Severe brain fog after 4 hours of non-stop reading",
    situation: "You've been staring at the same paragraph for 15 minutes. Words look like symbols and nothing is entering your brain.",
    choices: ["Step outside for a 10-minute walk, drink cold water, and stretch your spine", "Chug another sugary energy drink and force your eyes to stay on the page", "Stare blankly at your desk for another 2 hours feeling miserable"],
    feedback: {
      "Step outside for a 10-minute walk, drink cold water, and stretch your spine": "Physical movement increases cerebral blood flow and resets acetylcholine levels needed for attention.",
      "Chug another sugary energy drink and force your eyes to stay on the page": "Excessive caffeine on an exhausted brain causes jitters and increases cognitive blunders.",
      "Stare blankly at your desk for another 2 hours feeling miserable": "Staring without processing creates negative associations with your study desk."
    },
    xp: 15
  },
  {
    title: "Sudden change in the exam question pattern",
    situation: "The exam starts and the first section has completely different question weightages than previous years.",
    choices: ["Take 2 minutes to scan the whole paper, mark questions you know best, and tackle those first", "Complain internally about how unfair the university is for the first 45 minutes", "Rush into the hardest question first with anger"],
    feedback: {
      "Take 2 minutes to scan the whole paper, mark questions you know best, and tackle those first": "Cognitive flexibility and prioritizing low-hanging marks builds momentum and secures a baseline score.",
      "Complain internally about how unfair the university is for the first 45 minutes": "Ruminating on exam fairness during the timed test consumes clock time you cannot get back.",
      "Rush into the hardest question first with anger": "Tackling high-friction questions under emotional distress burns working memory early."
    },
    xp: 20
  },
  {
    title: "Total loss of motivation 48 hours before an exam",
    situation: "You have 2 days left, but you feel completely numb, apathetic, and devoid of any motivation to open your book.",
    choices: ["Commit to just 5 minutes on one small concept with low expectations", "Wait around until 'inspiration' or panic strikes", "Binge watch TV shows to numb the underlying anxiety"],
    feedback: {
      "Commit to just 5 minutes on one small concept with low expectations": "Motivation follows behavioral activation, not the other way around. Action sparks momentum.",
      "Wait around until 'inspiration' or panic strikes": "Waiting for emotional readiness leads to last-minute crisis and sleepless nights.",
      "Binge watch TV shows to numb the underlying anxiety": "Numbing provides temporary escape, but the compounding dread makes restarting harder."
    },
    xp: 15
  },
  {
    title: "Fear of forgetting formulas despite studying them",
    situation: "You studied all the formulas, but you have an intrusive thought that during the exam, every equation will vanish from your memory.",
    choices: ["Do a quick 5-minute blank-sheet blurt test to prove your retrieval works", "Reread the formula sheet for the 15th time passively", "Stay awake worrying about how bad your memory is"],
    feedback: {
      "Do a quick 5-minute blank-sheet blurt test to prove your retrieval works": "Retrieval practice builds metacognitive calibration, silencing the anxiety with objective proof.",
      "Reread the formula sheet for the 15th time passively": "Passive re-reading creates an illusion of competence without building robust retrieval pathways.",
      "Stay awake worrying about how bad your memory is": "Worrying consumes sleep cycles needed to encode those very formulas."
    },
    xp: 15
  },
  {
    title: "Studying with a friend who keeps spiraling out loud",
    situation: "You organized a study session with a friend, but they spend every 10 minutes complaining: 'We're going to fail! It's impossible!'",
    choices: ["Propose a silent 25-minute focus block with mutual check-ins only during breaks", "Absorb their panic and start agreeing that you're both doomed", "Abruptly get angry and walk out of the room"],
    feedback: {
      "Propose a silent 25-minute focus block with mutual check-ins only during breaks": "Structural boundaries preserve the partnership while preventing emotional contagion.",
      "Absorb their panic and start agreeing that you're both doomed": "Panic contagion drags both students into helplessness.",
      "Abruptly get angry and walk out of the room": "Reactive outbursts damage relationships when a structured boundary solves the problem."
    },
    xp: 15
  },
  {
    title: "Mock test score drops right before finals",
    situation: "You took a practice exam 3 days before finals and scored 15 marks lower than your previous attempt.",
    choices: ["Categorize the dropped marks: were they silly misreads or concept gaps?", "Tear up the paper and conclude your studying was completely useless", "Decide to stay awake for the next 48 hours to compensate"],
    feedback: {
      "Categorize the dropped marks: were they silly misreads or concept gaps?": "Error categorization converts distress into a surgical 48-hour revision roadmap.",
      "Tear up the paper and conclude your studying was completely useless": "Emotional overreaction ignores the 85% of content you still mastered.",
      "Decide to stay awake for the next 48 hours to compensate": "Sleep deprivation guarantees you make the exact same careless mistakes on the real day."
    },
    xp: 20
  },
  {
    title: "The 600-page dense textbook with 3 days left",
    situation: "You are staring at a massive 600-page textbook and have only 72 hours until the paper. Panic begins setting in.",
    choices: ["Reverse-engineer past 5 years' papers to isolate the 20% high-yield concepts", "Attempt to read from page 1 to 600 word-for-word in panic", "Give up completely and skim only summary paragraphs at 3 AM"],
    feedback: {
      "Reverse-engineer past 5 years' papers to isolate the 20% high-yield concepts": "The Pareto 80/20 principle lets you master 80% of testable concepts with surgical efficiency.",
      "Attempt to read from page 1 to 600 word-for-word in panic": "Linear reading under extreme time pressure leads to shallow comprehension and exhaustion by chapter 3.",
      "Give up completely and skim only summary paragraphs at 3 AM": "Summaries without context don't stick. Prioritize solving actual questions instead."
    },
    xp: 20
  },
  {
    title: "Mind wandering every 5 minutes while reading",
    situation: "You read the same paragraph 4 times and realize your thoughts keep drifting to unrelated memories or worries.",
    choices: ["Read with a pen in hand and write 3-word summary bullets in the margin", "Force yourself to stare at the page until your eyes hurt", "Put the book away and scroll social media for 2 hours"],
    feedback: {
      "Read with a pen in hand and write 3-word summary bullets in the margin": "Active motor engagement forces executive attention to sync with visual reading.",
      "Force yourself to stare at the page until your eyes hurt": "Passive forced staring creates cognitive friction without building neural encoding.",
      "Put the book away and scroll social media for 2 hours": "Defaulting to high-dopamine apps reinforces the attention fragmentation loop."
    },
    xp: 15
  },
  {
    title: "Debating whether to skip meals to get more study time",
    situation: "You are behind schedule and consider skipping lunch and dinner so you don't lose 45 minutes of revision time.",
    choices: ["Take 20 minutes for a balanced meal with protein and complex carbs", "Skip both meals and live on black coffee until midnight", "Eat junk food rapidly at your desk while reading messy pages"],
    feedback: {
      "Take 20 minutes for a balanced meal with protein and complex carbs": "The brain consumes 20% of your body's glucose. Proper nutrition prevents the late-afternoon cognitive slump.",
      "Skip both meals and live on black coffee until midnight": "Hypoglycemia combined with excess caffeine causes tremors, brain fog, and severe irritability.",
      "Eat junk food rapidly at your desk while reading messy pages": "High-sugar spikes cause rapid insulin crashes, leaving you lethargic 45 minutes later."
    },
    xp: 15
  },
  {
    title: "Exam room neighbor furiously flipping pages",
    situation: "Twenty minutes into a 3-hour exam, the student next to you starts violently turning pages and asking for extra supplements.",
    choices: ["Adjust your posture, look strictly at your own paper, and remind yourself: 'Their pace is not my test'", "Speed up haphazardly to match their page count", "Assume you are failing and start sweating"],
    feedback: {
      "Adjust your posture, look strictly at your own paper, and remind yourself: 'Their pace is not my test'": "Tunnel vision on your own exam protocol prevents sensory contagion and careless errors.",
      "Speed up haphazardly to match their page count": "Rushing causes misread question prompts and unforced calculation errors.",
      "Assume you are failing and start sweating": "Volume of writing rarely correlates with scoring accuracy. Focus on precision and marks allocation."
    },
    xp: 20
  },
  {
    title: "Paralyzed deciding which subject to tackle first today",
    situation: "You sit down at your study desk at 9 AM with Math, Physics, and History spread out, unable to decide which one to begin.",
    choices: ["Flip a coin or roll a die and commit unconditionally to that subject for 30 minutes", "Spend an hour searching Reddit for 'best order to study subjects'", "Get overwhelmed and leave your desk to lie down"],
    feedback: {
      "Flip a coin or roll a die and commit unconditionally to that subject for 30 minutes": "Eliminating choice eliminates decision fatigue. Any focused action beats analysis paralysis.",
      "Spend an hour searching Reddit for 'best order to study subjects'": "Meta-work feels productive but wastes your peak morning cognitive alertness.",
      "Get overwhelmed and leave your desk to lie down": "Avoidance reinforces the anxiety around sitting at your desk."
    },
    xp: 15
  },
  {
    title: "Teacher gives a harsh general warning to the whole class",
    situation: "Your professor announces angrily: 'Half of this batch will fail the final exam if you keep performing like this.'",
    choices: ["Decouple yourself from the collective lecture and review your specific syllabus checklist", "Take it as a personal prophecy and believe you are doomed to fail", "Complain bitterly with classmates for the next 2 hours"],
    feedback: {
      "Decouple yourself from the collective lecture and review your specific syllabus checklist": "Professors use shock rhetoric to scare slacking students. Your personal preparation is what determines your grade.",
      "Take it as a personal prophecy and believe you are doomed to fail": "Internalizing generalized classroom threats sabotages your self-efficacy.",
      "Complain bitterly with classmates for the next 2 hours": "Collective outrage bonds students in misery rather than driving study action."
    },
    xp: 15
  },
  {
    title: "Intrusive thought: 'What if I fail and ruin my future?'",
    situation: "While writing notes, an acute wave of dread hits you with vivid thoughts of failing, disappointing your parents, and being unemployed.",
    choices: ["Notice the thought, label it as 'future catastrophe story', and bring attention back to the current sentence", "Fight the thought with intense mental arguments", "Stop studying and look up job statistics in panic"],
    feedback: {
      "Notice the thought, label it as 'future catastrophe story', and bring attention back to the current sentence": "Cognitive defusion acknowledges the brain's threat-detection system without buying into the catastrophic fiction.",
      "Fight the thought with intense mental arguments": "Thought suppression produces a rebound effect, making the fearful imagery stronger.",
      "Stop studying and look up job statistics in panic": "Compulsive reassurance seeking validates the irrational fear and costs valuable study time."
    },
    xp: 20
  },
  {
    title: "Energy drink crash halfway through an afternoon exam",
    situation: "You drank two high-caffeine energy drinks at 1 PM. By 3 PM in the middle of your exam, your hands are shaky and your brain feels drained.",
    choices: ["Sip cool water, chew peppermint or take slow deep breaths to stabilize nervous system baseline", "Panic and start rushing your answers before you collapse", "Lay your head down on the desk in defeat"],
    feedback: {
      "Sip cool water, chew peppermint or take slow deep breaths to stabilize nervous system baseline": "Hydration accelerates caffeine clearance, while slow diaphragmatic breathing reduces autonomic tremors.",
      "Panic and start rushing your answers before you collapse": "Rushing during an autonomic crash produces messy, unreadable handwriting and skipped points.",
      "Lay your head down on the desk in defeat": "Surrendering 45 minutes of exam time throws away recoverable partial marks."
    },
    xp: 15
  },
  {
    title: "Online study call devolves into memes and complaints",
    situation: "You joined a Discord/Zoom study room to stay accountable, but members have been sharing memes and venting for 45 minutes.",
    choices: ["Say 'I need to hit mute for a 30-minute sprint, see you at the break!' and mute audio", "Keep laughing at memes while feeling secretly guilty inside", "Rude-quit the call without saying anything and feel annoyed"],
    feedback: {
      "Say 'I need to hit mute for a 30-minute sprint, see you at the break!' and mute audio": "Gentle assertive boundary setting anchors your goals while role-modeling productivity for others.",
      "Keep laughing at memes while feeling secretly guilty inside": "Guilty distraction gives neither genuine relaxation nor genuine study progress.",
      "Rude-quit the call without saying anything and feel annoyed": "A quick polite transition protects both social ties and your focus."
    },
    xp: 15
  },
  {
    title: "Scoring low on a question you thought you solved correctly",
    situation: "Your mock paper comes back and a 10-mark numerical question has a zero because of a simple calculation mistake in step 2.",
    choices: ["Highlight the step 2 error in red and write the preventative rule in your mistakes journal", "Curse the professor for being overly strict and crumple the test", "Assume you don't understand the fundamental math and lose hope"],
    feedback: {
      "Highlight the step 2 error in red and write the preventative rule in your mistakes journal": "Tracking specific error mechanisms (e.g. sign errors, unit conversion) cuts repeat blunders by 70%.",
      "Curse the professor for being overly strict and crumple the test": "Blaming the grader prevents you from fixing the exact habits that lose marks on finals.",
      "Assume you don't understand the fundamental math and lose hope": "Overgeneralizing a calculation slip into a lack of intelligence is a classic cognitive distortion."
    },
    xp: 20
  },
  {
    title: "The temptation to copy or cheat during an online test",
    situation: "During an unproctored online midterm, classmates text you answer keys on WhatsApp. You are tempted to copy.",
    choices: ["Mute WhatsApp, close the browser tabs, and write your own genuine answers", "Copy the entire answer key to get an easy 100%", "Copy just two questions thinking 'it won't hurt'"],
    feedback: {
      "Mute WhatsApp, close the browser tabs, and write your own genuine answers": "Academic integrity protects you from disqualification and builds true cognitive confidence for in-person proctored finals.",
      "Copy the entire answer key to get an easy 100%": "Identical answer keys trigger plagiarism algorithms, risking suspension or course failure.",
      "Copy just two questions thinking 'it won't hurt'": "Partial dishonesty creates persistent anxiety of being caught throughout the term."
    },
    xp: 20
  },
  {
    title: "Realizing you misinterpreted an essay question 30 mins in",
    situation: "Halfway through writing a long response, you re-read the prompt and realize you argued the opposite of what was asked.",
    choices: ["Write a transition paragraph pivoting the argument to directly address the true prompt", "Scribble out all 3 pages and start crying", "Continue writing the wrong argument hoping the grader won't notice"],
    feedback: {
      "Write a transition paragraph pivoting the argument to directly address the true prompt": "Strategic course correction salvages written marks by demonstrating intellectual nuance and critical thinking.",
      "Scribble out all 3 pages and start crying": "Destroying previous work wastes time and leaves your booklet with blank pages.",
      "Continue writing the wrong argument hoping the grader won't notice": "Graders follow explicit rubrics; off-topic essays score zero on content criteria."
    },
    xp: 20
  },
  {
    title: "Studying in a noisy environment with no quiet room",
    situation: "Your dorm or house is loud with TV noise, talking, and siblings. You cannot find a completely silent space.",
    choices: ["Put on white noise/binaural beats with earphones and do active practice problems", "Spend 2 hours angrily yelling at everyone to be quiet", "Give up studying until 2 AM when everyone is asleep"],
    feedback: {
      "Put on white noise/binaural beats with earphones and do active practice problems": "Active writing and problem solving shields your working memory from ambient auditory chatter.",
      "Spend 2 hours angrily yelling at everyone to be quiet": "Emotional conflict drains your prefrontal cortex energy before you read a single line.",
      "Give up studying until 2 AM when everyone is asleep": "Flipping your circadian cycle leaves you sleep-deprived during daylight exams."
    },
    xp: 15
  },
  {
    title: "The urge to check Instagram after finishing just 1 problem",
    situation: "You solved one physics problem and your hand automatically reaches out for your phone to check notifications.",
    choices: ["Notice the dopamine craving, put your phone face down, and do 1 more problem first", "Open Instagram 'just for 30 seconds' which turns into 25 minutes", "Lock your phone away in frustration and quit studying"],
    feedback: {
      "Notice the dopamine craving, put your phone face down, and do 1 more problem first": "Delaying gratification by just one additional task strengthens executive inhibitory control.",
      "Open Instagram 'just for 30 seconds' which turns into 25 minutes": "Social feeds are engineered for infinite scrolling; brief checks trigger immediate attention capture.",
      "Lock your phone away in frustration and quit studying": "Extreme reactive frustration prevents sustained study habit formation."
    },
    xp: 15
  },
  {
    title: "Sickness or fever 2 days before finals",
    situation: "You wake up with a sore throat, mild fever, and heavy head 48 hours before an exam.",
    choices: ["Consult a doctor, rest with hydration, and review high-yield flashcards in bed at a relaxed pace", "Force yourself to sit at your desk for 14 hours shivering with fever", "Panic and convince yourself your semester is ruined"],
    feedback: {
      "Consult a doctor, rest with hydration, and review high-yield flashcards in bed at a relaxed pace": "Physical recovery maximizes exam-day cognitive stamina. Low-friction review maintains familiarity.",
      "Force yourself to sit at your desk for 14 hours shivering with fever": "Straining a sick body worsens inflammation and leads to complete delirium on exam morning.",
      "Panic and convince yourself your semester is ruined": "Medical documentation protects exam accommodations if severe, while calm rest salvages the score."
    },
    xp: 20
  },
  {
    title: "Stuck in a YouTube tutorial loop without doing practice",
    situation: "You have watched 3 hours of YouTube programming/calculus tutorials, but you haven't written a single line of code or math.",
    choices: ["Pause the video, open a blank editor or notebook, and recreate the last problem independently", "Watch another 2-hour tutorial video at 1.5x speed", "Bookmark 20 more videos for later without practicing"],
    feedback: {
      "Pause the video, open a blank editor or notebook, and recreate the last problem independently": "The generation effect: building from scratch creates 3x stronger synaptic connections than watching others.",
      "Watch another 2-hour tutorial video at 1.5x speed": "Passive tutorial consumption creates the illusion of learning without actual neural competence.",
      "Bookmark 20 more videos for later without practicing": "Hoarding resources is a coping mechanism for feeling unprepared."
    },
    xp: 15
  },
  {
    title: "Two heavy exams scheduled on the exact same date",
    situation: "Your timetable has Chemistry at 9 AM and History at 2 PM on the same day. You feel overwhelmed.",
    choices: ["Split your study day into dedicated blocks: Morning for Chemistry, Afternoon for History", "Focus 100% on Chemistry and ignore History completely until the night before", "Panic-switch between both subjects every 15 minutes"],
    feedback: {
      "Split your study day into dedicated blocks: Morning for Chemistry, Afternoon for History": "Structured time-blocking prevents cognitive cross-contamination and ensures balanced coverage.",
      "Focus 100% on Chemistry and ignore History completely until the night before": "Ignoring an entire subject guarantees an afternoon burnout failure.",
      "Panic-switch between both subjects every 15 minutes": "Constant switching increases attention residue, reducing retention in both."
    },
    xp: 20
  },
  {
    title: "Laptop glitches 15 minutes before an online submission",
    situation: "Your laptop freezes right when you are about to submit your final assignment PDF. The portal closes in 15 minutes.",
    choices: ["Take a timestamped photo on your phone, restart the laptop calmly, and email the file from your phone", "Smash the keyboard in rage and panic-cry for 10 minutes", "Close the laptop and assume the professor won't care"],
    feedback: {
      "Take a timestamped photo on your phone, restart the laptop calmly, and email the file from your phone": "Objective timestamped proof combined with multi-channel backup protects your deadline submission.",
      "Smash the keyboard in rage and panic-cry for 10 minutes": "Emotional panic costs the remaining minutes needed to execute a mobile fallback.",
      "Close the laptop and assume the professor won't care": "Silence without evidence results in an automatic zero on course rubrics."
    },
    xp: 20
  },
  {
    title: "Feeling out of place in an advanced honors class",
    situation: "In your advanced seminar, students are asking sophisticated questions and you feel like the admissions team made a mistake letting you in.",
    choices: ["Remind yourself you earned your seat, and ask questions to learn rather than to impress", "Stop speaking entirely and avoid eye contact with the professor", "Drop the course in secret out of shame"],
    feedback: {
      "Remind yourself you earned your seat, and ask questions to learn rather than to impress": "Growth mindset: you are in the room to expand your capacity, not to prove you are already finished.",
      "Stop speaking entirely and avoid eye contact with the professor": "Hiding prevents you from getting feedback and deepens feelings of inadequacy.",
      "Drop the course in secret out of shame": "Quitting before testing your abilities deprives you of transformative academic growth."
    },
    xp: 15
  },
  {
    title: "15 minutes left on the clock and 2 questions unwritten",
    situation: "The proctor says '15 minutes remaining' and you still have two 5-mark conceptual questions unattempted.",
    choices: ["Write structured bullet points and labeled diagrams for both questions to capture partial marks", "Write a lengthy introduction for only one question and leave the second completely blank", "Panic, drop your pen, and stare at the wall in defeat"],
    feedback: {
      "Write structured bullet points and labeled diagrams for both questions to capture partial marks": "Rubric grading awards key terms and concepts; bullet points across two questions yield far higher partial marks than one half-finished essay.",
      "Write a lengthy introduction for only one question and leave the second completely blank": "A blank question guarantees zero, capping your potential score.",
      "Panic, drop your pen, and stare at the wall in defeat": "Surrendering the last 15 minutes throws away 10 accessible marks."
    },
    xp: 20
  },
  {
    title: "Overwhelming guilt after taking a necessary 1-hour rest",
    situation: "You studied for 4 focused hours, took a 1-hour dinner break, and now feel intense guilt that you 'wasted' an hour.",
    choices: ["Reframe rest as biological maintenance: your brain needed that downtime to consolidate memories", "Punish yourself by scheduling an all-nighter with no sleep", "Lose motivation and refuse to study for the rest of the night"],
    feedback: {
      "Reframe rest as biological maintenance: your brain needed that downtime to consolidate memories": "Cognitive performance is cyclical. Downtime resets neurotransmitters required for working memory.",
      "Punish yourself by scheduling an all-nighter with no sleep": "Guilt-driven punishment leads to chronic burnout and diminishing returns.",
      "Lose motivation and refuse to study for the rest of the night": "Allowing guilt to dictate your evening destroys the momentum you already built."
    },
    xp: 15
  },
  {
    title: "Debating whether to learn a brand-new topic on exam morning",
    situation: "It is 7:30 AM on exam day. You see a topic in the syllabus you never read. You contemplate cramming it now.",
    choices: ["Stick strictly to reviewing formulas and concepts you already understand", "Frantically try to read the new topic from scratch right now", "Call classmates in panic asking them to explain the entire theory in 5 minutes"],
    feedback: {
      "Stick strictly to reviewing formulas and concepts you already understand": "The 'No New Input' rule on exam morning prevents cognitive interference and protects recall confidence.",
      "Frantically try to read the new topic from scratch right now": "Last-minute unfamiliar input creates anxiety that interferes with the 90% of material you already know.",
      "Call classmates in panic asking them to explain the entire theory in 5 minutes": "Panicked last-minute explanations confuse formulas right before test time."
    },
    xp: 15
  },
  {
    title: "A competitive peer shares contradictory notes before an exam",
    situation: "A notoriously competitive classmate sends you a file claiming the teacher changed the definitions for key formulas.",
    choices: ["Cross-verify against the official textbook or teacher's official lecture slides calmly", "Panic and rewrite your study notes according to their file", "Accuse them publicly in the class group chat of sabotage"],
    feedback: {
      "Cross-verify against the official textbook or teacher's official lecture slides calmly": "Always rely on primary authoritative sources. Independent verification protects your confidence.",
      "Panic and rewrite your study notes according to their file": "Unverified second-hand information introduces errors right before test time.",
      "Accuse them publicly in the class group chat of sabotage": "Starting interpersonal drama right before an exam drains emotional stamina."
    },
    xp: 15
  },
  {
    title: "Eye strain and neck stiffness after a long screen day",
    situation: "You have been reading PDFs on your tablet for 6 hours. Your eyes burn and your neck is rigid.",
    choices: ["Do the 20-20-20 eye reset, roll your neck and shoulders, and switch to physical paper notes", "Increase screen brightness and keep squinting at the screen", "Ignore the pain and keep reading until you get a migraine"],
    feedback: {
      "Do the 20-20-20 eye reset, roll your neck and shoulders, and switch to physical paper notes": "Looking 20 feet away for 20 seconds relaxes optic ciliary muscles, preventing tension headaches.",
      "Increase screen brightness and keep squinting at the screen": "Higher brightness on fatigued eyes accelerates retinal exhaustion.",
      "Ignore the pain and keep reading until you get a migraine": "A full migraine incapacitates your studying for the next 24 hours."
    },
    xp: 15
  },
  {
    title: "Paralyzed writing the first sentence of a major paper",
    situation: "You have been staring at an empty white Google Doc for 45 minutes, unable to craft the 'perfect' opening sentence.",
    choices: ["Write an intentionally terrible placeholder sentence and skip straight to the body arguments", "Keep deleting and rewriting the first five words for another hour", "Close the document and declare you have writer's block"],
    feedback: {
      "Write an intentionally terrible placeholder sentence and skip straight to the body arguments": "The 'zero draft' rule: you cannot edit a blank page. Lowering the barrier to entry unlocks flow.",
      "Keep deleting and rewriting the first five words for another hour": "Front-loaded perfectionism burns willpower before the argument is formulated.",
      "Close the document and declare you have writer's block": "Labeling hesitation as writer's block makes resuming tomorrow even more intimidating."
    },
    xp: 15
  },
  {
    title: "Sudden feeling of detachment and apathy mid-study",
    situation: "In the middle of solving equations, a sudden feeling of emotional numbness hits you: 'None of this matters anyway.'",
    choices: ["Do a quick 5-4-3-2-1 sensory grounding exercise, drink cold water, and stretch your legs", "Keep working in a dissociated state without registering answers", "Give up studying and sleep for 14 hours straight"],
    feedback: {
      "Do a quick 5-4-3-2-1 sensory grounding exercise, drink cold water, and stretch your legs": "Sensory grounding re-engages the nervous system with immediate physical reality, cutting off dissociation.",
      "Keep working in a dissociated state without registering answers": "Working while disconnected results in zero retention and mistakes.",
      "Give up studying and sleep for 14 hours straight": "Excessive sleep avoidance reinforces depression loops."
    },
    xp: 15
  },
  {
    title: "Receiving harsh feedback on a project draft from a professor",
    situation: "Your advisor marks your draft with heavy red ink and writes: 'This needs significant restructuring.'",
    choices: ["Separate your personal worth from the paper, list the 3 specific action points, and revise systematically", "Take it as proof that the professor dislikes you and give up on honors", "Trash the project and start an entirely new topic from scratch"],
    feedback: {
      "Separate your personal worth from the paper, list the 3 specific action points, and revise systematically": "Critique is an instruction manual for improvement, not an assessment of your human dignity.",
      "Take it as proof that the professor dislikes you and give up on honors": "Personalizing academic critique blinds you to actionable advice.",
      "Trash the project and start an entirely new topic from scratch": "Throwing away weeks of work due to temporary hurt feelings creates an impossible time deficit."
    },
    xp: 20
  },
  {
    title: "Personal relationship drama during peak exam week",
    situation: "A close friend or partner sends an emotionally charged text message during your key revision day.",
    choices: ["Send a polite pause message: 'I care about this, but I must focus until 6 PM. Let us talk tonight.'", "Engage in a 3-hour texting argument while leaving your books open", "Ignore the message completely with ghosting, feeling guilty all day"],
    feedback: {
      "Send a polite pause message: 'I care about this, but I must focus until 6 PM. Let us talk tonight.'": "Clear, compassionate compartmentalization protects your exam focus without damaging important relationships.",
      "Engage in a 3-hour texting argument while leaving your books open": "Emotional arousal floods your brain with cortisol, destroying working memory recall.",
      "Ignore the message completely with ghosting, feeling guilty all day": "Guilt and worry create background cognitive drag that impedes study depth."
    },
    xp: 15
  },
  {
    title: "Finishing the exam 30 minutes before the bell",
    situation: "You completed all questions with 30 minutes remaining. Half the class is still writing, and you are tempted to leave early.",
    choices: ["Stay seated and do a structured 3-pass review: check arithmetic, verify units, and confirm all sub-parts are answered", "Hand in your paper immediately to look cool and walk out", "Stare at the ceiling and daydream for the last 30 minutes"],
    feedback: {
      "Stay seated and do a structured 3-pass review: check arithmetic, verify units, and confirm all sub-parts are answered": "A systematic review catches an average of 4-8 marks in overlooked calculation or misread sub-questions.",
      "Hand in your paper immediately to look cool and walk out": "Leaving early saves 30 minutes of time but forfeits the opportunity to catch unforced errors.",
      "Stare at the ceiling and daydream for the last 30 minutes": "Daydreaming squanders the highest return-on-investment minutes of your exam."
    },
    xp: 20
  }
];
