// ---------- Configuração do formulário ----------
// O FormSubmit recebe o formulário e repassa por e-mail (https://formsubmit.co).
// O primeiro envio gera um e-mail de confirmação: só depois de clicar nele as mensagens chegam.
const CONTACT_ENDPOINT = 'https://formsubmit.co/ajax/matheus.soldesi@gmail.com';

document.getElementById('ano').textContent = new Date().getFullYear();

// ---------- Menu mobile ----------
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');

function setMenu(open) {
  navLinks.classList.toggle('show', open);
  hamburger.setAttribute('aria-expanded', String(open));
  hamburger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}

hamburger.addEventListener('click', () => setMenu(!navLinks.classList.contains('show')));
navLinks.addEventListener('click', (e) => {
  if (e.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && navLinks.classList.contains('show')) {
    setMenu(false);
    hamburger.focus();
  }
});

// ---------- Destaca no menu a seção visível ----------
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    const link = navLinks.querySelector(`a[href="#${entry.target.id}"]`);
    if (!link) return;
    if (entry.isIntersecting) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
}, { rootMargin: '-45% 0px -54% 0px' });

document.querySelectorAll('main > section').forEach((s) => sectionObserver.observe(s));

// ---------- Detalhes dos projetos ----------
document.querySelectorAll('[data-dialog]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const dialog = document.getElementById(btn.dataset.dialog);
    dialog.showModal();
    dialog.scrollTop = 0;
  });
});

document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.addEventListener('click', (e) => {
    // clique no fundo (fora do conteúdo) ou no botão de fechar
    if (e.target === dialog || e.target.closest('[data-close]')) dialog.close();
  });
});

// ---------- Formulário de contato ----------
const form = document.getElementById('contactForm');
const submitBtn = document.getElementById('submitBtn');
const formMessage = document.getElementById('formMessage');

function showMessage(state, text) {
  formMessage.dataset.state = state;
  formMessage.textContent = text;
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  showMessage('', '');

  const data = Object.fromEntries(new FormData(form).entries());
  if (data._honey) return; // robô
  delete data._honey;

  submitBtn.disabled = true;
  submitBtn.textContent = 'Enviando...';

  try {
    const res = await fetch(CONTACT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        ...data,
        _replyto: data.email,
        _subject: `[Portfólio] Mensagem de ${data.nome}`,
        _template: 'table',
      }),
    });
    const result = await res.json().catch(() => ({}));

    // o serviço pode responder 200 e ainda assim recusar (success: "false")
    if (!res.ok || String(result.success) === 'false') {
      throw new Error(result.message || result.error || `HTTP ${res.status}`);
    }

    form.reset();
    showMessage('ok', 'Mensagem enviada, obrigado! Respondo assim que puder.');
  } catch (err) {
    console.error('Falha no envio do formulário:', err);
    showMessage('erro', 'Não consegui enviar agora. Seu texto continua aqui: tente de novo ou me chame no LinkedIn.');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Enviar mensagem';
  }
});
