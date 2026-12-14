document.documentElement.classList.add('js');

const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('on');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('on'));
}

const carousel = document.querySelector('[data-carousel]');

if (carousel) {
  const track = carousel.querySelector('[data-carousel-track]');
  const slides = Array.from(carousel.querySelectorAll('.carousel-slide'));
  const dotsContainer = carousel.querySelector('[data-carousel-dots]');
  const previousButton = carousel.querySelector('[data-carousel-prev]');
  const nextButton = carousel.querySelector('[data-carousel-next]');
  let currentSlide = 0;
  let touchStartX = 0;
  let touchEndX = 0;

  const showSlide = (index) => {
    const previousTransform = track.style.transform || 'translateX(0px)';
    currentSlide = (index + slides.length) % slides.length;
    const slideWidth = slides[0].getBoundingClientRect().width;
    const nextTransform = `translateX(-${currentSlide * slideWidth}px)`;

    track.getAnimations().forEach((animation) => animation.cancel());
    track.style.transform = nextTransform;
    if (typeof track.animate === 'function' && previousTransform !== nextTransform) {
      track.animate(
        [{ transform: previousTransform }, { transform: nextTransform }],
        { duration: 500, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    }

    dotsContainer.querySelectorAll('.carousel-dot').forEach((dot, dotIndex) => {
      const isActive = dotIndex === currentSlide;
      dot.classList.toggle('active', isActive);
      dot.setAttribute('aria-current', isActive ? 'true' : 'false');
    });
  };

  slides.forEach((slide, index) => {
    const dot = document.createElement('button');
    dot.className = `carousel-dot${index === 0 ? ' active' : ''}`;
    dot.type = 'button';
    dot.setAttribute('aria-label', `Tampilkan gambar ${index + 1}`);
    dot.setAttribute('aria-current', index === 0 ? 'true' : 'false');
    dot.addEventListener('click', () => showSlide(index));
    dotsContainer.appendChild(dot);
  });

  previousButton.addEventListener('click', () => showSlide(currentSlide - 1));
  nextButton.addEventListener('click', () => showSlide(currentSlide + 1));

  carousel.addEventListener('touchstart', (event) => {
    touchStartX = event.changedTouches[0].screenX;
  }, { passive: true });

  carousel.addEventListener('touchend', (event) => {
    touchEndX = event.changedTouches[0].screenX;
    const distance = touchStartX - touchEndX;
    if (Math.abs(distance) > 45) {
      showSlide(currentSlide + (distance > 0 ? 1 : -1));
    }
  }, { passive: true });

  window.addEventListener('resize', () => showSlide(currentSlide));
}

const campusExternalUrls = {
  bos: '',
  manager: ''
};

const campusLinks = document.querySelectorAll('[data-campus-link]');

campusLinks.forEach((link) => {
  const externalUrl = (campusExternalUrls[link.dataset.campusLink] || link.dataset.externalUrl || '').trim();
  if (externalUrl) {
    link.href = externalUrl;
    link.target = '_blank';
    link.rel = 'noopener';
  }
});

const filterButtons = document.querySelectorAll('.filter-btn');
const portfolioItems = document.querySelectorAll('.portfolio-item');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle('active', isActive);
      filterButton.setAttribute('aria-pressed', String(isActive));
    });

    const filter = button.dataset.filter;
    portfolioItems.forEach((item) => {
      item.hidden = filter !== 'all' && item.dataset.cat !== filter;
    });
  });
});

const contactForm = document.querySelector('#contactForm');

if (contactForm) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(contactForm);
    const message = [
      'Halo CRA University, saya ingin mengetahui lebih lanjut.',
      '',
      `Nama Lengkap: ${formData.get('name')}`,
      `Email / WhatsApp: ${formData.get('contact')}`,
      `Perusahaan / Komunitas: ${formData.get('organization') || '-'}`,
      `Program yang Diminati: ${formData.get('program')}`,
      `Pesan: ${formData.get('message') || '-'}`
    ].join('\n');
    const whatsappUrl = `https://wa.me/6285755976016?text=${encodeURIComponent(message)}`;

    window.location.href = whatsappUrl;
  });
}

const primaryNavigation = document.querySelector('#primary-navigation');

if (primaryNavigation && !primaryNavigation.querySelector('[data-news-navigation]')) {
  const newsDropdown = document.createElement('div');
  newsDropdown.className = 'nav-dropdown';
  newsDropdown.dataset.newsNavigation = 'true';
  newsDropdown.innerHTML = `
    <button class="nav-disclosure" type="button" aria-expanded="false">BERITA <span aria-hidden="true">⌄</span></button>
    <ul class="nav-menu">
      <li><a href="artikel.html">Artikel</a></li>
    </ul>
  `;
  const callToAction = primaryNavigation.querySelector('.nav-cta');
  primaryNavigation.insertBefore(newsDropdown, callToAction);
}

const menuButton = document.querySelector('.hamb');
const navigationLinks = document.querySelectorAll('.nav-links a');
const navDisclosures = document.querySelectorAll('.nav-disclosure');

const closeDropdown = (button) => {
  button.setAttribute('aria-expanded', 'false');
  const dropdown = button.closest('.nav-subdropdown');
  if (dropdown) {
    dropdown.classList.remove('is-open');
  }

  const submenu = button.nextElementSibling;
  const nestedSubmenu = button.parentElement.classList.contains('nav-parent')
    ? button.parentElement.nextElementSibling
    : submenu;
  if (nestedSubmenu) {
    nestedSubmenu.querySelectorAll('.nav-subdropdown').forEach((item) => item.classList.remove('is-open'));
    nestedSubmenu.querySelectorAll('.nav-disclosure').forEach((childButton) => {
      childButton.setAttribute('aria-expanded', 'false');
    });
  }
};

const openDropdown = (button) => {
  button.setAttribute('aria-expanded', 'true');
  const dropdown = button.closest('.nav-subdropdown');
  if (dropdown) {
    dropdown.classList.add('is-open');
  }
};

const closeDropdowns = () => {
  navDisclosures.forEach(closeDropdown);
};

if (menuButton) {
  const closeMenu = () => {
    document.body.classList.remove('menu-open');
    closeDropdowns();
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Buka menu');
    menuButton.textContent = '☰';
  };

  menuButton.addEventListener('click', () => {
    const isOpen = document.body.classList.toggle('menu-open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
    menuButton.setAttribute('aria-label', isOpen ? 'Tutup menu' : 'Buka menu');
    menuButton.textContent = isOpen ? '×' : '☰';
  });

  navigationLinks.forEach((link) => link.addEventListener('click', closeMenu));

  navDisclosures.forEach((button) => {
    button.addEventListener('click', () => {
      const isExpanded = button.getAttribute('aria-expanded') === 'true';
      const dropdown = button.closest('.nav-dropdown, .nav-subdropdown');

      dropdown.parentElement.querySelectorAll(':scope > .nav-dropdown > .nav-disclosure, :scope > .nav-subdropdown > .nav-parent > .nav-disclosure').forEach((sibling) => {
        if (sibling !== button) {
          closeDropdown(sibling);
        }
      });

      if (isExpanded) {
        closeDropdown(button);
      } else {
        openDropdown(button);
      }
    });
  });

  document.addEventListener('click', (event) => {
    if (primaryNavigation && !primaryNavigation.contains(event.target)) {
      closeDropdowns();
    }
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 900 && document.body.classList.contains('menu-open')) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (document.body.classList.contains('menu-open')) {
        closeMenu();
        menuButton.focus();
      } else {
        closeDropdowns();
      }
    }
  });
}
