(function () {
  const PER_SET = 10;
  const params = new URLSearchParams(window.location.search);
  const setNo = Math.max(1, parseInt(params.get('set') || '1', 10));

  const start = (setNo - 1) * PER_SET;
  const end = Math.min(start + PER_SET, QUESTIONS.length);
  const questions = QUESTIONS.slice(start, end);

  document.getElementById('setNo').textContent = setNo;

  const body = document.getElementById('quizBody');
  const progressBar = document.getElementById('progressBar');
  const scoreNote = document.getElementById('scoreNote');
  const resultCard = document.getElementById('resultCard');
  const resultText = document.getElementById('resultText');
  const retryBtn = document.getElementById('retryBtn');

  const state = { answered: 0, correct: 0 };
  const total = questions.length;

  if (questions.length === 0) {
    body.innerHTML = '<p>找不到這份題本，請回到首頁重新選擇。</p>';
    return;
  }

  questions.forEach((q, idx) => {
    const card = document.createElement('section');
    card.className = 'q-card';

    const num = document.createElement('span');
    num.className = 'q-num';
    num.textContent = q.id;
    card.appendChild(num);

    const stem = document.createElement('span');
    stem.className = 'q-stem';
    stem.textContent = q.stem;
    card.appendChild(stem);

    if (q.table) {
      const wrap = document.createElement('div');
      wrap.className = 'q-table-wrap';
      wrap.innerHTML = q.table;
      card.appendChild(wrap);
    }

    if (q.image) {
      const img = document.createElement('img');
      img.className = 'q-image';
      img.src = q.image;
      img.alt = `第 ${q.id} 題附圖`;
      img.loading = 'lazy';
      card.appendChild(img);

      const caption = document.createElement('div');
      caption.className = 'q-image-caption';
      caption.textContent = '📎 題目附圖／附表（原始考卷頁面）';
      card.appendChild(caption);
    }

    const optionsWrap = document.createElement('div');
    optionsWrap.className = 'options';

    const feedback = document.createElement('div');
    feedback.className = 'feedback';

    ['A', 'B', 'C', 'D'].forEach((letter) => {
      const text = q.options[letter];
      if (text === undefined) return;

      const optBtn = document.createElement('button');
      optBtn.type = 'button';
      optBtn.className = 'option';

      const letterSpan = document.createElement('span');
      letterSpan.className = 'opt-letter';
      letterSpan.textContent = letter;

      const textSpan = document.createElement('span');
      textSpan.textContent = text;

      optBtn.appendChild(letterSpan);
      optBtn.appendChild(textSpan);

      optBtn.addEventListener('click', () => {
        if (optionsWrap.dataset.locked === '1') return;
        optionsWrap.dataset.locked = '1';

        const isCorrect = letter === q.answer;
        optBtn.classList.add(isCorrect ? 'selected-correct' : 'selected-wrong');

        if (!isCorrect) {
          optionsWrap.querySelectorAll('.option').forEach((el) => {
            if (el.querySelector('.opt-letter').textContent === q.answer) {
              el.classList.add('reveal-correct');
            }
          });
        }

        optionsWrap.querySelectorAll('.option').forEach((el) => el.classList.add('disabled'));

        feedback.className = 'feedback show ' + (isCorrect ? 'correct' : 'wrong');
        feedback.innerHTML = `
          <span class="verdict ${isCorrect ? 'correct-text' : 'wrong-text'}">${isCorrect ? '✅ 答對了！' : '❌ 答錯了，正確答案是 (' + q.answer + ')'}</span>
          <span class="explain-label">📝 解析：</span>${q.explanation}
        `;

        state.answered++;
        if (isCorrect) state.correct++;
        updateProgress();
      });

      optionsWrap.appendChild(optBtn);
    });

    card.appendChild(optionsWrap);
    card.appendChild(feedback);
    body.appendChild(card);
  });

  function updateProgress() {
    const pct = Math.round((state.answered / total) * 100);
    progressBar.style.width = pct + '%';
    scoreNote.textContent = `已作答 ${state.answered} / ${total} 題　目前答對 ${state.correct} 題`;

    if (state.answered === total) {
      resultCard.classList.remove('hidden');
      const pctScore = Math.round((state.correct / total) * 100);
      resultText.textContent = `你在這份題本中答對了 ${state.correct} / ${total} 題（正確率 ${pctScore}%）`;
      resultCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  retryBtn.addEventListener('click', () => {
    window.location.reload();
  });

  updateProgress();
})();
