const menuButton = document.querySelector('.menu-button');
const navigation = document.querySelector('#navigation');

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  navigation.hidden = !open;
}

menuButton.addEventListener('click', () => setMenu(navigation.hidden));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('click', event => {
  if (!navigation.hidden && !event.target.closest('.header')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !navigation.hidden) {
    setMenu(false);
    menuButton.focus();
  }
});

const flavors = {
  strawberry: {
    title: 'Клубничное шу',
    description: 'Заварное пирожное с хрустящим кракелином, ванильным кремом и свежей клубникой.'
  },
  vanilla: {
    title: 'Ванильный мильфей',
    description: 'Тонкие карамелизованные слои теста с ванильным кремом между ними.'
  },
  pistachio: {
    title: 'Фисташковый макарон',
    description: 'Миндальные половинки с фисташковым кремом и дроблёной фисташкой.'
  }
};

const dialog = document.querySelector('#detail');
const dialogPhoto = dialog.querySelector('.dialog-photo');
const dialogCategory = dialog.querySelector('#dialog-category');
const dialogTitle = dialog.querySelector('#dialog-title');
const dialogDescription = dialog.querySelector('#dialog-description');
const dialogAction = dialog.querySelector('#dialog-action');
const selection = document.querySelector('#selection');
let activeBox;

document.querySelectorAll('[data-flavor]').forEach(button => {
  button.addEventListener('click', () => {
    const flavor = button.dataset.flavor;
    activeBox = undefined;
    dialogPhoto.className = 'dialog-photo photo-' + flavor;
    dialogPhoto.hidden = false;
    dialogCategory.textContent = 'Коллекция Remove';
    dialogTitle.textContent = flavors[flavor].title;
    dialogDescription.textContent = flavors[flavor].description;
    dialogAction.textContent = 'К наборам';
    dialog.showModal();
  });
});

document.querySelectorAll('[data-box]').forEach(button => {
  button.addEventListener('click', () => {
    activeBox = Number(button.dataset.box);
    dialogPhoto.hidden = true;
    dialogCategory.textContent = 'Набор Remove';
    dialogTitle.textContent = activeBox === 3 ? 'Попробовать всё' : 'Поделиться';
    dialogDescription.textContent = activeBox === 3
      ? 'По одному пирожному каждого вкуса: клубничное шу, ванильный мильфей и фисташковый макарон.'
      : 'По два пирожных каждого вкуса: клубничное шу, ванильный мильфей и фисташковый макарон.';
    dialogAction.textContent = activeBox === 3 ? 'Выбрать 3 пирожных' : 'Выбрать 6 пирожных';
    dialog.showModal();
  });
});

dialogAction.addEventListener('click', () => {
  dialog.close();
  if (activeBox) {
    selection.textContent = 'Вы выбрали набор из ' + activeBox + ' пирожных.';
  } else {
    location.hash = 'boxes';
  }
});
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const hero = document.querySelector('.hero');
const stage = hero.querySelector('.hero-stage');
let animationFrame = 0;
let progress = 0;
let lastFrameTime = 0;

function phase(value, start, end) {
  const ratio = Math.min(1, Math.max(0, (value - start) / (end - start)));
  return ratio * ratio * (3 - 2 * ratio);
}

function renderScene(value) {
  const introExit = phase(value, .04, .36);
  const photoExit = phase(value, .12, .48);
  const signatureEnter = phase(value, .25, .53);
  const signatureExit = phase(value, .73, .94);
  const fogSweep = phase(value, .44, .89);

  const properties = {
    '--copy-opacity': 1 - introExit,
    '--copy-shift': -introExit * 88 + 'px',
    '--copy-visibility': introExit > .985 ? 'hidden' : 'visible',
    '--photo-opacity': 1 - photoExit,
    '--photo-shift': -phase(value, 0, .53) * 114 + 'px',
    '--photo-scale': 1.035 + phase(value, 0, .53) * .19,
    '--signature-opacity': signatureEnter * (1 - signatureExit),
    '--signature-shift': (1 - signatureEnter) * 35 - signatureExit * 25 + 'px',
    '--signature-scale': .89 + signatureEnter * .11 + signatureExit * .065,
    '--signature-photo': 60 + phase(value, .27, .88) * 22 + '%',
    '--fog-opacity': phase(value, .32, .62),
    '--fog-x': -7 + fogSweep * 13 + '%',
    '--fog-y': 57 - fogSweep * 80 + '%',
    '--mist-opacity': phase(value, .63, .93),
    '--cream-opacity': phase(value, .84, 1)
  };

  Object.entries(properties).forEach(([name, value]) => stage.style.setProperty(name, value));
}

function updateScene(time) {
  const length = hero.offsetHeight - stage.offsetHeight;
  const target = length > 0 ? Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / length)) : 0;
  const elapsed = lastFrameTime ? time - lastFrameTime : 16;
  progress += (target - progress) * (1 - Math.exp(-elapsed / 56));
  if (Math.abs(target - progress) < .001) progress = target;
  renderScene(progress);

  if (progress === target) {
    animationFrame = 0;
    lastFrameTime = 0;
    return;
  }
  lastFrameTime = time;
  animationFrame = requestAnimationFrame(updateScene);
}

function requestScene() {
  if (animationFrame || motionPreference.matches) return;
  animationFrame = requestAnimationFrame(updateScene);
}

function syncMotion() {
  hero.classList.toggle('has-scroll-scene', !motionPreference.matches);
  if (motionPreference.matches) {
    cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    lastFrameTime = 0;
    progress = 0;
    renderScene(progress);
  } else {
    requestScene();
  }
}

if ('IntersectionObserver' in window) {
  const reveals = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      reveals.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -24px 0px' });
  document.documentElement.classList.toggle('motion', !motionPreference.matches);
  document.querySelectorAll('.reveal').forEach(element => reveals.observe(element));
}

motionPreference.addEventListener('change', () => {
  document.documentElement.classList.toggle('motion', 'IntersectionObserver' in window && !motionPreference.matches);
  syncMotion();
});
window.addEventListener('scroll', requestScene, { passive: true });
window.addEventListener('resize', requestScene);
syncMotion();
