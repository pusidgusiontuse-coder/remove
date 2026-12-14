const browserLanguage = navigator.language || navigator.languages?.[0] || 'ru';
const language = /^ru(?:-|$)/i.test(browserLanguage) ? 'ru' : 'en';
document.documentElement.lang = language;

if (language === 'en') {
  document.querySelectorAll('[data-en]').forEach(element => {
    // Keep decorative icons, line breaks, and emphasized text in place.
    const textNode = Array.from(element.childNodes).find(node =>
      node.nodeType === Node.TEXT_NODE && node.textContent.trim()
    );
    if (textNode) {
      textNode.textContent = textNode.textContent.replace(/\S(?:[\s\S]*\S)?/, element.dataset.en);
    }
  });
  document.querySelectorAll('[data-en-label]').forEach(element => {
    element.setAttribute('aria-label', element.dataset.enLabel);
  });
  const description = document.querySelector('meta[name="description"]');
  description.content = description.dataset.enContent;
}

const messages = {
  ru: {
    openMenu: 'Открыть меню',
    closeMenu: 'Закрыть меню',
    collection: 'Коллекция Remove',
    seeBoxes: 'К наборам',
    box: 'Набор Remove',
    chooseBox: count => `Выбрать ${count} пирожных`,
    selectedBox: count => `Вы выбрали набор из ${count} пирожных.`
  },
  en: {
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    collection: 'The Remove collection',
    seeBoxes: 'Explore the boxes',
    box: 'Remove pastry box',
    chooseBox: count => `Choose ${count} pastries`,
    selectedBox: count => `You selected a box of ${count} pastries.`
  }
}[language];

const menuButton = document.querySelector('.menu-button');
const navigation = document.querySelector('#navigation');

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? messages.closeMenu : messages.openMenu);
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

const flavors = language === 'en' ? {
  strawberry: {
    title: 'Strawberry choux',
    description: 'Choux pastry with a crisp craquelin topping, vanilla cream, and fresh strawberries.'
  },
  vanilla: {
    title: 'Vanilla mille-feuille',
    description: 'Thin layers of caramelized puff pastry filled with vanilla cream.'
  },
  pistachio: {
    title: 'Pistachio macaron',
    description: 'Almond shells with pistachio cream and crushed pistachios.'
  }
} : {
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

const boxDescriptions = {
  ru: {
    3: 'По одному пирожному каждого вкуса: клубничное шу, ванильный мильфей и фисташковый макарон.',
    6: 'По два пирожных каждого вкуса: клубничное шу, ванильный мильфей и фисташковый макарон.'
  },
  en: {
    3: 'One of each flavor: strawberry choux, vanilla mille-feuille, and pistachio macaron.',
    6: 'Two of each flavor: strawberry choux, vanilla mille-feuille, and pistachio macaron.'
  }
}[language];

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
    dialogCategory.textContent = messages.collection;
    dialogTitle.textContent = flavors[flavor].title;
    dialogDescription.textContent = flavors[flavor].description;
    dialogAction.textContent = messages.seeBoxes;
    dialog.showModal();
  });
});

document.querySelectorAll('[data-box]').forEach(button => {
  button.addEventListener('click', () => {
    activeBox = Number(button.dataset.box);
    dialogPhoto.hidden = true;
    dialogCategory.textContent = messages.box;
    dialogTitle.textContent = button.querySelector('strong').textContent;
    dialogDescription.textContent = boxDescriptions[activeBox];
    dialogAction.textContent = messages.chooseBox(activeBox);
    dialog.showModal();
  });
});

dialogAction.addEventListener('click', () => {
  dialog.close();
  if (activeBox) {
    selection.textContent = messages.selectedBox(activeBox);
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
const copy = stage.querySelector('.hero-copy');
const caption = stage.querySelector('.hero-caption');
const photo = stage.querySelector('.hero-photo');
const signature = stage.querySelector('.hero-signature');
const fog = stage.querySelector('.hero-fog');
let animationFrame = 0;
let sceneLength = 0;
let progress = -1;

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

  const zoom = phase(value, 0, .53);
  copy.style.opacity = caption.style.opacity = 1 - introExit;
  copy.style.visibility = introExit > .985 ? 'hidden' : 'visible';
  copy.style.transform = `translate3d(0, ${-introExit * 88}px, 0)`;
  photo.style.transform = `translate3d(0, ${-zoom * 10}%, 0) scale(${1.035 + zoom * .19})`;
  stage.style.setProperty('--photo-opacity', 1 - photoExit);
  signature.style.opacity = signatureEnter * (1 - signatureExit);
  const rise = (1 - signatureEnter) * 35 - signatureExit * 25;
  const scale = .89 + signatureEnter * .11 + signatureExit * .065;
  signature.style.transform = `translate3d(0, ${rise}px, 0) scale(${scale})`;
  fog.style.opacity = phase(value, .32, .62);
  fog.style.setProperty('--fog-x', -7 + fogSweep * 13 + '%');
  fog.style.setProperty('--fog-y', 57 - fogSweep * 80 + '%');
  fog.style.setProperty('--mist-opacity', phase(value, .63, .93));
  stage.style.setProperty('--cream-opacity', phase(value, .84, 1));
}

// The hero starts at the document origin. Measure only when its size changes.
function measureScene() {
  sceneLength = hero.offsetHeight - stage.offsetHeight;
  updateScene();
}

function updateScene() {
  animationFrame = 0;
  const next = sceneLength > 0 ? Math.min(1, Math.max(0, window.scrollY / sceneLength)) : 0;
  if (next === progress) return;
  progress = next;
  renderScene(progress);
}

function requestScene() {
  if (animationFrame || motionPreference.matches || (progress === 1 && window.scrollY >= sceneLength)) return;
  animationFrame = requestAnimationFrame(updateScene);
}

function syncMotion() {
  hero.classList.toggle('has-scroll-scene', !motionPreference.matches);
  cancelAnimationFrame(animationFrame);
  measureScene();
}

if ('IntersectionObserver' in window) {
  const activity = new IntersectionObserver(entries => {
    for (const entry of entries) {
      entry.target.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused';
    }
  });
  document.querySelectorAll('.floating, .drift').forEach(element => activity.observe(element));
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
if ('ResizeObserver' in window) {
  const sizeObserver = new ResizeObserver(measureScene);
  sizeObserver.observe(hero);
  sizeObserver.observe(stage);
} else {
  window.addEventListener('resize', measureScene);
}
window.addEventListener('pageshow', measureScene);
syncMotion();
