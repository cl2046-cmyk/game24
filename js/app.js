(function () {
  'use strict';

  var flipInner = document.getElementById('flipInner');
  var answerText = document.getElementById('answerText');
  var askForm = document.getElementById('askForm');
  var questionInput = document.getElementById('questionInput');
  var btnSubmit = document.getElementById('btnSubmit');

  var answers = window.ANSWERS || [];
  var busy = false;
  var prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function randomAnswer() {
    if (!answers.length) return '书页空白，稍后再问。';
    var i = Math.floor(Math.random() * answers.length);
    return answers[i];
  }

  function setAnswerHtml(text) {
    var safe = String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
    answerText.innerHTML = safe.replace(/\n/g, '<br />');
  }

  function runFlipSequence(newText) {
    if (prefersReduced) {
      setAnswerHtml(newText);
      busy = false;
      btnSubmit.disabled = false;
      return;
    }

    var safety = setTimeout(function () {
      setAnswerHtml(newText);
      flipInner.classList.remove('is-flipped');
      busy = false;
      btnSubmit.disabled = false;
    }, 4800);

    function done() {
      clearTimeout(safety);
      busy = false;
      btnSubmit.disabled = false;
    }

    flipInner.classList.add('is-flipped');

    flipInner.addEventListener(
      'transitionend',
      function onFirstEnd(e) {
        if (e.propertyName !== 'transform') return;
        flipInner.removeEventListener('transitionend', onFirstEnd);
        setAnswerHtml(newText);
        requestAnimationFrame(function () {
          flipInner.classList.remove('is-flipped');
          flipInner.addEventListener(
            'transitionend',
            function onSecondEnd(ev) {
              if (ev.propertyName !== 'transform') return;
              flipInner.removeEventListener('transitionend', onSecondEnd);
              done();
            },
            { once: true }
          );
        });
      },
      { once: true }
    );
  }

  askForm.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;

    var q = questionInput.value.trim();
    if (!q) {
      questionInput.focus();
      questionInput.classList.add('input-shake');
      setTimeout(function () {
        questionInput.classList.remove('input-shake');
      }, 400);
      return;
    }

    busy = true;
    btnSubmit.disabled = true;

    var next = randomAnswer();
    runFlipSequence(next);
  });
})();
