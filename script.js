// Small KnowNow board demo: mood -> 11 face-down tiles -> reveal one, one re-roll.
(() => {
  const TILES = {
    '🧭': { kind: 'Go somewhere', low: 'Walk a street near you that you have never walked down.', ok: 'Find a café or library you have never been to and spend 20 minutes there.', high: 'Take a bus to a stop you have never got off at and explore for an hour.' },
    '🧠': { kind: 'Learn something', low: 'Look up how one object on your desk is made.', ok: 'Ask someone older how they learned their favourite skill.', high: 'Teach a friend something you learned this week in five minutes.' },
    '🔧': { kind: 'Unstick something', low: 'Fix one small thing you have been ignoring.', ok: 'Reply to the message you have been putting off.', high: 'Book the appointment you keep postponing.' },
    '🎲': { kind: 'See what happens', low: 'Order the item you would never pick.', ok: 'Let a coin flip decide your lunch.', high: 'Say yes to the next invitation you get today.' },
    '🔑': { kind: 'Open a door', low: 'Send a thank-you note to someone who helped you.', ok: 'Ask a shopkeeper how they started their business.', high: 'Introduce yourself to someone at work you have never spoken to.' },
    '🗺️': { kind: 'Map your world', low: 'Sketch the route you take every day from memory.', ok: 'Find the oldest building within a kilometre of you.', high: 'Plan and lead a mini walking tour for a friend.' },
    '💥': { kind: 'Break a pattern', low: 'Take a different route home.', ok: 'Spend an hour with your phone in another room.', high: 'Do one thing today you usually say "maybe later" to.' },
    '🪛': { kind: 'Make or repair', low: 'Sew on a loose button.', ok: 'Cook something with only what is already in the kitchen.', high: 'Build or repair something and give it to someone.' },
    '🎭': { kind: 'Step on stage', low: 'Read one paragraph aloud to yourself, slowly.', ok: 'Share a story in a group chat as a voice note.', high: 'Speak up first in your next meeting or class.' },
    '📖': { kind: 'Read the room', low: 'Read a page of something outside your usual genre.', ok: 'Ask someone what they are reading and why.', high: 'Swap a book with a friend and discuss it this week.' },
    '🌀': { kind: 'Wildcard', low: 'Spend ten minutes outside without headphones.', ok: 'Compliment a stranger on something specific.', high: 'Volunteer an hour somewhere nearby.' },
  };
  const effort = { low: '1 · quiet', ok: '3 · steady', high: '5 · exposed' };

  const q = document.getElementById('demo-q');
  const moods = document.getElementById('moods');
  const board = document.getElementById('board');
  const note = document.getElementById('demo-note');
  let mood, turns;

  const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(p => p[1]);

  function deal(m) {
    mood = m; turns = 0;
    moods.hidden = true; board.hidden = false;
    q.textContent = 'Turn one over.';
    note.innerHTML = 'Each face hints at the <em>kind</em> of challenge. You get one re-roll.';
    board.innerHTML = '';
    shuffle(Object.keys(TILES)).forEach(e => {
      const b = document.createElement('button');
      b.textContent = e;
      b.setAttribute('aria-label', TILES[e].kind);
      b.title = TILES[e].kind;
      b.onclick = () => reveal(b, e);
      board.appendChild(b);
    });
  }

  function reveal(btn, e) {
    turns++;
    const t = TILES[e];
    board.querySelectorAll('button').forEach(b => { b.classList.remove('picked'); });
    btn.classList.add('picked');
    btn.disabled = true;
    const final = turns >= 2;
    q.textContent = final ? "Today's challenge" : t.kind;
    note.innerHTML = `<strong>${t[mood]}</strong>Effort ${effort[mood]}. ` +
      (final ? 'That is the one for today.' : 'Keep it, or turn one more.');
    if (!final) {
      const keep = document.createElement('button');
      keep.textContent = 'Keep this one';
      keep.onclick = () => { turns = 1; reveal(btn, e); };
      note.appendChild(document.createElement('br'));
      note.appendChild(keep);
    } else {
      board.querySelectorAll('button:not(.picked)').forEach(b => b.disabled = true);
      const again = document.createElement('button');
      again.textContent = 'Start over';
      again.onclick = () => { board.hidden = true; moods.hidden = false; q.textContent = 'How are you feeling today?'; note.textContent = 'Tap a mood to deal the board.'; };
      note.appendChild(document.createElement('br'));
      note.appendChild(again);
    }
  }

  moods.querySelectorAll('button').forEach(b => b.onclick = () => deal(b.dataset.mood));
})();
