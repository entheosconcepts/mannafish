/* Jehovah Java: the Great Minds Blend. Ken, 31 Dec 2026: "Make another tab ... for quotes from these psychologists", then "maybe inventors, other
   people who might be greatly inspiring ... I don't want to be ignorant of other people who have existed before me. At the same time, I don't
   want to be influenced by them if their destiny is eternity without God."
   Each line: [how sure, words]. q = a known quotation; r = a common rendering; u = widely credited to them, source not verified; p = their idea in other words (not a quotation).
   faith: c = publicly professed faith in Christ; n = said they did not believe in God; "" = no clear public profession of faith in Christ that we know of.
   That is only what they said in public. It is not a judgment of anyone's heart. */
(function () {
  var P = [
    // the psychologists, in the order Ken gave them
    ["Sigmund Freud", "Psychoanalysis, the unconscious mind and defense mechanisms", "n", [["q", "The ego is not master in its own house."], ["r", "Dreams are the royal road to the unconscious."], ["q", "Anatomy is destiny."]]],
    ["Carl Jung", "Archetypes, the shadow, personality and the collective unconscious", "", [["u", "What you resist persists."], ["u", "The privilege of a lifetime is to become who you truly are."], ["q", "There is no coming to consciousness without pain."], ["q", "Who looks outside, dreams; who looks inside, awakes."]]],
    ["William James", "Habits, consciousness, religious experience and functional psychology", "", [["q", "My experience is what I agree to attend to."], ["q", "The art of being wise is the art of knowing what to overlook."], ["q", "Believe that life is worth living, and your belief will help create the fact."]]],
    ["Abraham Maslow", "Human motivation and the hierarchy of needs", "n", [["q", "What a man can be, he must be."], ["r", "If the only tool you have is a hammer, everything tends to look like a nail."], ["p", "Growth requires moving beyond the security of the familiar."]]],
    ["Viktor Frankl", "Finding meaning and purpose through suffering", "", [["q", "When we are no longer able to change a situation, we are challenged to change ourselves."], ["p", "We retain the freedom to choose our attitude toward our circumstances."], ["p", "Happiness is a consequence of meaningful living, rather than something to pursue directly."]]],
    ["B. F. Skinner", "Behavior modification and reinforcement", "n", [["q", "A failure is not always a mistake."], ["p", "Behavior is shaped by its consequences."], ["p", "Reinforcement increases the likelihood that behavior will be repeated."]]],
    ["Carl Rogers", "Personal growth, empathy and person-centered therapy", "", [["q", "The good life is a process, not a state of being."], ["q", "The curious paradox is that when I accept myself just as I am, then I can change."], ["p", "Accepting yourself makes personal change possible."], ["p", "Genuine listening creates conditions for growth."]]],
    ["Alfred Adler", "Inferiority complexes, belonging and individual psychology", "", [["u", "The only normal people are the ones you don't know very well."], ["p", "Feelings of inferiority can motivate achievement."], ["p", "Our interpretation of experiences helps determine their influence on us."]]],
    ["Ivan Pavlov", "Classical conditioning", "", [["q", "Facts are the air of science."], ["p", "Repeated associations can produce automatic responses."], ["p", "Learned responses can be weakened through extinction."]]],
    ["Jean Piaget", "Cognitive development and how children learn", "", [["p", "Intelligence enables adaptation."], ["p", "Children actively construct their understanding of the world."], ["p", "Education should develop independent and creative thinkers."]]],
    ["Albert Bandura", "Social learning and self-efficacy", "", [["p", "People learn by observing others."], ["p", "Belief in one's capabilities influences performance."], ["p", "Personal behavior and environment influence each other."]]],
    ["Daniel Kahneman", "Cognitive biases, judgment and decision-making", "", [["q", "Nothing in life is as important as you think it is while you are thinking about it."], ["p", "People tend to fear losses more than they value equivalent gains."], ["p", "Confidence does not necessarily indicate accuracy."]]],
    ["Jordan Peterson", "Personality, responsibility, meaning and psychological interpretations of biblical narratives", "", [["q", "Tell the truth\u2014or, at least, don't lie."], ["p", "Compare your progress with your former self rather than with other people."], ["p", "Pursue meaningful responsibilities rather than immediate gratification."]]],
    ["Martin Seligman", "Positive psychology and learned helplessness", "", [["p", "Optimism can be learned."], ["p", "Repeated uncontrollable adversity can produce helplessness."], ["p", "Flourishing involves more than experiencing pleasure."]]],
    ["Kurt Lewin", "Group dynamics, leadership and behavioral change", "", [["q", "There is nothing so practical as a good theory."], ["p", "Behavior is a function of the person and their environment."], ["p", "Changing group conditions can change individual behavior."]]],
    ["Carol Dweck", "Growth mindset", "", [["p", "Abilities can be developed."], ["p", "Failure can provide opportunities for learning."], ["p", "Effective strategies and perseverance matter more than simply appearing talented."]]],
    ["Robert Cialdini", "Persuasion and influence", "", [["p", "People tend to reciprocate favors."], ["p", "People look to others for evidence of appropriate behavior."], ["p", "Scarcity increases perceived value."]]],
    ["Leon Festinger", "Cognitive dissonance", "", [["p", "Contradictory beliefs create psychological discomfort."], ["p", "People sometimes change their beliefs to justify their actions."], ["p", "People evaluate themselves by comparing themselves with others."]]],
    ["Erik Erikson", "Identity and psychosocial development", "", [["p", "Personality continues developing throughout life."], ["p", "Each developmental stage presents a psychological challenge."], ["p", "Establishing identity is a central developmental task."]]],
    ["Aaron Beck", "Cognitive behavioral therapy", "", [["p", "Thoughts influence emotions and behavior."], ["p", "Automatic negative thoughts can distort reality."], ["p", "Changing distorted thinking can reduce emotional distress."]]],
    ["Albert Ellis", "Rational emotive behavior therapy", "n", [["p", "Our beliefs about events influence our emotional reactions."], ["p", "Irrational demands create unnecessary suffering."], ["p", "Self-acceptance need not depend on achievement."]]],
    ["Solomon Asch", "Conformity and peer pressure", "", [["p", "Group pressure can override individual judgment."], ["p", "People sometimes publicly agree with what they privately reject."], ["p", "One dissenting voice can reduce conformity."]]],
    ["Stanley Milgram", "Obedience to authority", "", [["p", "Ordinary people can perform harmful actions under authority pressure."], ["p", "Situational pressures can overpower personal convictions."], ["p", "Perceived authority can diminish one's sense of personal responsibility."]]],
    ["John B. Watson", "Behaviorism", "", [["p", "Psychology should scientifically study observable behavior."], ["p", "Emotional responses can be conditioned."], ["p", "Environment plays a major role in behavioral development."]]],
    ["Wilhelm Wundt", "Establishing experimental psychology", "", [["p", "Mental processes can be investigated scientifically."], ["p", "Conscious experience deserves systematic study."], ["p", "Attention influences conscious perception."]]],
    ["Edward Thorndike", "The law of effect", "", [["p", "Satisfying consequences strengthen behavior."], ["p", "Learning frequently occurs through trial and error."], ["p", "Practice can strengthen learned associations."]]],
    ["Hermann Ebbinghaus", "Memory and the forgetting curve", "", [["q", "Psychology has a long past, but only a short history."], ["p", "Forgetting occurs rapidly without reinforcement."], ["p", "Spaced repetition improves retention."]]],
    ["Philip Zimbardo", "Situational influences on behavior and the controversial Stanford prison experiment", "", [["p", "Social environments can influence moral behavior."], ["p", "Assigned roles can affect conduct."], ["p", "Ordinary people are capable of heroic action."]]],
    ["Gordon Allport", "Personality traits and prejudice", "c", [["p", "Every personality is unique."], ["p", "Present motivations can become independent of their original causes."], ["p", "Intergroup contact under appropriate conditions can reduce prejudice."]]],
    ["Walter Mischel", "Delayed gratification and self-control", "", [["p", "Self-control strategies can be learned."], ["p", "Attention management helps people resist temptation."], ["p", "Behavior varies according to circumstances."]]],
    ["Alfred Binet", "Intelligence testing", "", [["p", "Intelligence is not necessarily fixed."], ["p", "Educational intervention can improve mental performance."], ["p", "A test score cannot capture the entirety of human ability."]]],
    ["Norman Triplett", "Social facilitation and pioneering experimental social psychology", "", [["p", "Competition can improve performance."], ["p", "The presence of others can influence individual effort."], ["p", "Social conditions affect individual performance."]]],
    // inventors, scientists and others (added 31 Dec at Ken's ask)
    ["George Washington Carver", "Farm science, and hundreds of uses for the peanut and sweet potato", "c", [["u", "I love to think of nature as an unlimited broadcasting station, through which God speaks to us every hour, if we will only tune in."]]],
    ["Samuel Morse", "The telegraph and Morse code", "c", [["q", "What hath God wrought!"]]],
    ["Michael Faraday", "The electric motor and the generator", "c", [["q", "Nothing is too wonderful to be true, if it be consistent with the laws of nature."]]],
    ["Blaise Pascal", "Mathematics and an early calculating machine", "c", [["q", "The heart has its reasons, which reason does not know."], ["r", "All of humanity's problems stem from man's inability to sit quietly in a room alone."]]],
    ["Isaac Newton", "Gravity and the laws of motion", "", [["q", "If I have seen further, it is by standing on the shoulders of giants."]]],
    ["Louis Pasteur", "Germ theory, vaccines and pasteurized milk", "", [["r", "Chance favors only the prepared mind."]]],
    ["Wilbur Wright", "The first airplane, with his brother Orville", "", [["q", "It is possible to fly without motors, but not without knowledge and skill."]]],
    ["Thomas Edison", "The phonograph and a practical light bulb", "", [["r", "Genius is one percent inspiration and ninety-nine percent perspiration."]]],
    ["Benjamin Franklin", "The lightning rod, printing and statesmanship", "", [["q", "Well done is better than well said."]]],
    ["Albert Einstein", "Relativity", "", [["q", "Imagination is more important than knowledge."]]],
    ["Helen Keller", "Author and advocate who was deaf and blind", "", [["r", "The best and most beautiful things in the world cannot be seen or even touched. They must be felt with the heart."]]],
    ["Abraham Lincoln", "President who led the nation through the Civil War", "", [["q", "With malice toward none, with charity for all."]]],
    ["Frederick Douglass", "Escaped slavery and spoke against it", "c", [["q", "If there is no struggle, there is no progress."]]],
    ["Harriet Tubman", "The Underground Railroad", "c", [["q", "I never ran my train off the track, and I never lost a passenger."]]],
    ["Booker T. Washington", "Founding Tuskegee Institute", "c", [["r", "I shall allow no man to belittle my soul by making me hate him."]]],
    ["Martin Luther King Jr.", "The civil rights movement", "c", [["q", "Darkness cannot drive out darkness; only light can do that. Hate cannot drive out hate; only love can do that."]]],
    ["Augustine of Hippo", "Confessions, and shaping Christian teaching", "c", [["q", "You have made us for yourself, O Lord, and our heart is restless until it rests in you."]]],
    ["John Newton", "Slave trader turned pastor, who wrote Amazing Grace", "c", [["u", "I am a great sinner, and Christ is a great Savior."]]],
    ["William Carey", "Missionary to India", "c", [["r", "Expect great things from God; attempt great things for God."]]],
    ["George M\u00fcller", "Caring for thousands of orphans by prayer", "c", [["u", "The beginning of anxiety is the end of faith, and the beginning of true faith is the end of anxiety."]]],
    ["C. S. Lewis", "Mere Christianity and the Narnia books", "c", [["q", "I believe in Christianity as I believe that the sun has risen: not only because I see it, but because by it I see everything else."]]],
    ["Dietrich Bonhoeffer", "Pastor who stood against Hitler", "c", [["q", "When Christ calls a man, he bids him come and die."]]],
    ["Corrie ten Boom", "Hid Jewish families from the Nazis", "c", [["u", "Never be afraid to trust an unknown future to a known God."]]],
    ["Jim Elliot", "Missionary to Ecuador", "c", [["q", "He is no fool who gives what he cannot keep to gain that which he cannot lose."]]]
  ];
  // where the plain line would be too simple (checked 31 Dec)
  var NOTE = { "Isaac Newton": "Believed in God and studied Scripture; privately rejected the Trinity",
    "Louis Pasteur": "Believed in God; how closely he held the Catholic faith is disputed",
    "Jordan Peterson": "Teaches often on the Bible; has not said he is a Christian" };
  var out = [];
  P.forEach(function (p) { p[3].forEach(function (q) { out.push({ text: q[1], ref: p[0], sure: q[0], known: p[1], faith: p[2], note: NOTE[p[0]] || "", url: "https://en.wikipedia.org/wiki/" + encodeURIComponent(p[0].replace(/ /g, "_")) }); }); });
  window.POPCORN = window.POPCORN || {}; window.POPCORN.minds = out;
})();
