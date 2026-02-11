(function() {
  'use strict';

  if (typeof window.__app === 'undefined') {
    window.__app = {};
  }

  var app = window.__app;

  function throttle(func, wait) {
    var timeout = null;
    var previous = 0;
    return function() {
      var now = Date.now();
      var remaining = wait - (now - previous);
      var context = this;
      var args = arguments;
      if (remaining <= 0 || remaining > wait) {
        if (timeout) {
          clearTimeout(timeout);
          timeout = null;
        }
        previous = now;
        func.apply(context, args);
      } else if (!timeout) {
        timeout = setTimeout(function() {
          previous = Date.now();
          timeout = null;
          func.apply(context, args);
        }, remaining);
      }
    };
  }

  function debounce(func, wait) {
    var timeout;
    return function() {
      var context = this;
      var args = arguments;
      clearTimeout(timeout);
      timeout = setTimeout(function() {
        func.apply(context, args);
      }, wait);
    };
  }

  function initBurgerMenu() {
    if (app.burgerInit) return;
    app.burgerInit = true;

    var toggle = document.querySelector('.navbar-toggler, .c-nav__toggle');
    var collapse = document.querySelector('#navbarNav, .navbar-collapse');
    var body = document.body;

    if (!toggle || !collapse) return;

    function isOpen() {
      return collapse.classList.contains('show');
    }

    function openMenu() {
      collapse.classList.add('show');
      toggle.setAttribute('aria-expanded', 'true');
      body.classList.add('menu-open');
    }

    function closeMenu() {
      collapse.classList.remove('show');
      toggle.setAttribute('aria-expanded', 'false');
      body.classList.remove('menu-open');
    }

    toggle.addEventListener('click', function(e) {
      e.preventDefault();
      if (isOpen()) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && isOpen()) {
        closeMenu();
      }
    });

    document.addEventListener('click', function(e) {
      if (!isOpen()) return;
      if (!collapse.contains(e.target) && !toggle.contains(e.target)) {
        closeMenu();
      }
    });

    var navLinks = document.querySelectorAll('.nav-link, .c-nav__link');
    for (var i = 0; i < navLinks.length; i++) {
      navLinks[i].addEventListener('click', function() {
        if (isOpen()) {
          closeMenu();
        }
      });
    }

    var resizeHandler = debounce(function() {
      if (window.innerWidth >= 1024 && isOpen()) {
        closeMenu();
      }
    }, 150);

    window.addEventListener('resize', resizeHandler);
  }

  function initSmoothScroll() {
    if (app.smoothScrollInit) return;
    app.smoothScrollInit = true;

    var currentPath = window.location.pathname;
    var isHomepage = currentPath === '/' || currentPath === '/index.html' || currentPath.endsWith('/index.html');

    if (!isHomepage) {
      var internalLinks = document.querySelectorAll('a[href^="#"]:not([href="#"]):not([href="#!"])');
      for (var i = 0; i < internalLinks.length; i++) {
        var link = internalLinks[i];
        var href = link.getAttribute('href');
        if (href && href.startsWith('#') && href.length > 1) {
          link.setAttribute('href', '/' + href);
        }
      }
    }

    function getHeaderHeight() {
      var header = document.querySelector('.l-header, header');
      return header ? header.offsetHeight : 80;
    }

    function smoothScrollTo(target) {
      var headerHeight = getHeaderHeight();
      var targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;

      if ('scrollBehavior' in document.documentElement.style) {
        window.scrollTo({
          top: targetPosition,
          behavior: 'smooth'
        });
      } else {
        window.scrollTo(0, targetPosition);
      }
    }

    document.addEventListener('click', function(e) {
      var target = e.target.closest('a[href^="#"]');
      if (!target) return;

      var href = target.getAttribute('href');
      if (!href || href === '#' || href === '#!') return;

      var targetId = href.substring(1);
      var targetElement = document.getElementById(targetId);

      if (targetElement) {
        e.preventDefault();
        smoothScrollTo(targetElement);
        history.pushState(null, '', href);
      }
    });
  }

  function initScrollSpy() {
    if (app.scrollSpyInit) return;
    app.scrollSpyInit = true;

    var sections = document.querySelectorAll('section[id]');
    var navLinks = document.querySelectorAll('.nav-link[href^="#"], .c-nav__link[href^="#"]');

    if (sections.length === 0 || navLinks.length === 0) return;

    function updateActiveLink() {
      var scrollPos = window.scrollY + 100;

      sections.forEach(function(section) {
        var top = section.offsetTop;
        var bottom = top + section.offsetHeight;
        var id = section.getAttribute('id');

        if (scrollPos >= top && scrollPos < bottom) {
          navLinks.forEach(function(link) {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + id) {
              link.classList.add('active');
            }
          });
        }
      });
    }

    window.addEventListener('scroll', throttle(updateActiveLink, 100));
    updateActiveLink();
  }

  function initActiveMenu() {
    if (app.activeMenuInit) return;
    app.activeMenuInit = true;

    var currentPath = window.location.pathname;
    var navLinks = document.querySelectorAll('.nav-link, .c-nav__link');

    for (var i = 0; i < navLinks.length; i++) {
      var link = navLinks[i];
      var linkPath = link.getAttribute('href');

      if (!linkPath) continue;

      var isMatch = false;

      if (linkPath === '/' || linkPath === '/index.html') {
        if (currentPath === '/' || currentPath === '/index.html' || currentPath.endsWith('/index.html')) {
          isMatch = true;
        }
      } else if (linkPath.startsWith('/') && !linkPath.startsWith('/#')) {
        if (currentPath === linkPath || currentPath.endsWith(linkPath)) {
          isMatch = true;
        }
      }

      if (isMatch) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('active');
      } else {
        link.removeAttribute('aria-current');
        link.classList.remove('active');
      }
    }
  }

  function initScrollToTop() {
    if (app.scrollToTopInit) return;
    app.scrollToTopInit = true;

    var btn = document.createElement('button');
    btn.className = 'c-scroll-to-top';
    btn.setAttribute('aria-label', 'Scroll to top');
    btn.innerHTML = '↑';
    btn.style.cssText = 'position:fixed;bottom:20px;right:20px;width:48px;height:48px;background:var(--color-primary);color:var(--color-white);border:none;border-radius:50%;cursor:pointer;display:none;z-index:999;font-size:20px;transition:all 0.3s;box-shadow:var(--shadow-md);';

    document.body.appendChild(btn);

    function toggleButton() {
      if (window.scrollY > 300) {
        btn.style.display = 'block';
      } else {
        btn.style.display = 'none';
      }
    }

    btn.addEventListener('click', function() {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });

    window.addEventListener('scroll', throttle(toggleButton, 200));
    toggleButton();
  }

  function initImages() {
    if (app.imagesInit) return;
    app.imagesInit = true;

    var images = document.querySelectorAll('img');

    for (var i = 0; i < images.length; i++) {
      var img = images[i];

      if (!img.classList.contains('img-fluid')) {
        img.classList.add('img-fluid');
      }

      var hasLoading = img.hasAttribute('loading');
      var isCritical = img.hasAttribute('data-critical') || img.classList.contains('c-logo__img');

      if (!hasLoading && !isCritical) {
        img.setAttribute('loading', 'lazy');
      }

      img.addEventListener('error', function(e) {
        var failedImg = e.target;
        var isLogo = failedImg.classList.contains('c-logo__img');

        var svgPlaceholder = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect fill="%23f0f0f0" width="400" height="300"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="18" fill="%23999"%3EImage unavailable%3C/text%3E%3C/svg%3E';

        failedImg.src = svgPlaceholder;

        if (isLogo) {
          failedImg.style.maxHeight = '40px';
        }
      });
    }
  }

  function initForms() {
    if (app.formsInit) return;
    app.formsInit = true;

    var forms = document.querySelectorAll('form.needs-validation, form.c-form');

    function createNotificationContainer() {
      var container = document.getElementById('toast-container');
      if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.style.cssText = 'position:fixed;top:20px;right:20px;z-index:9999;max-width:350px;';
        document.body.appendChild(container);
      }
      return container;
    }

    app.notify = function(message, type) {
      var container = createNotificationContainer();
      var toast = document.createElement('div');
      toast.className = 'alert alert-' + (type || 'info') + ' alert-dismissible fade show';
      toast.setAttribute('role', 'alert');
      toast.style.marginBottom = '10px';
      toast.innerHTML = message + '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close" style="background:transparent;border:none;font-size:20px;cursor:pointer;">&times;</button>';

      container.appendChild(toast);

      var closeBtn = toast.querySelector('.btn-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', function() {
          toast.classList.remove('show');
          setTimeout(function() {
            if (toast.parentNode) {
              toast.parentNode.removeChild(toast);
            }
          }, 150);
        });
      }

      setTimeout(function() {
        toast.classList.remove('show');
        setTimeout(function() {
          if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
          }
        }, 150);
      }, 5000);
    };

    function validateField(field) {
      var value = field.value.trim();
      var type = field.type;
      var id = field.id;
      var name = field.name;
      var isValid = true;
      var errorMsg = '';

      if (field.hasAttribute('required') && !value) {
        isValid = false;
        errorMsg = 'This field is required.';
      } else if (type === 'email' && value) {
        var emailPattern = /^[^s@]+@[^s@]+.[^s@]+$/;
        if (!emailPattern.test(value)) {
          isValid = false;
          errorMsg = 'Please enter a valid email address.';
        }
      } else if (type === 'tel' && value) {
        var phonePattern = /^[+ds-()]{8,20}$/;
        if (!phonePattern.test(value)) {
          isValid = false;
          errorMsg = 'Please enter a valid phone number.';
        }
      } else if (field.tagName === 'TEXTAREA' && value && value.length < 10) {
        isValid = false;
        errorMsg = 'Message must be at least 10 characters.';
      } else if (type === 'checkbox' && field.hasAttribute('required') && !field.checked) {
        isValid = false;
        errorMsg = 'You must accept this to continue.';
      } else if (field.tagName === 'SELECT' && field.hasAttribute('required') && !value) {
        isValid = false;
        errorMsg = 'Please select an option.';
      }

      if (isValid) {
        field.classList.remove('is-invalid');
        field.classList.remove('is-error');
        var feedback = field.parentNode.querySelector('.invalid-feedback, .c-form__error');
        if (feedback) {
          feedback.style.display = 'none';
        }
      } else {
        field.classList.add('is-invalid');
        field.classList.add('is-error');
        var feedback = field.parentNode.querySelector('.invalid-feedback, .c-form__error');
        if (!feedback) {
          feedback = document.createElement('div');
          feedback.className = 'invalid-feedback c-form__error';
          feedback.style.display = 'block';
          field.parentNode.appendChild(feedback);
        }
        feedback.textContent = errorMsg;
        feedback.style.display = 'block';
      }

      return isValid;
    }

    for (var i = 0; i < forms.length; i++) {
      var form = forms[i];

      var fields = form.querySelectorAll('input, textarea, select');
      for (var j = 0; j < fields.length; j++) {
        fields[j].addEventListener('blur', function() {
          validateField(this);
        });
      }

      form.addEventListener('submit', function(e) {
        e.preventDefault();
        e.stopPropagation();

        var currentForm = e.target;
        currentForm.classList.add('was-validated');

        var formFields = currentForm.querySelectorAll('input, textarea, select');
        var isFormValid = true;

        for (var k = 0; k < formFields.length; k++) {
          if (!validateField(formFields[k])) {
            isFormValid = false;
          }
        }

        if (!isFormValid) {
          app.notify('Please correct the errors in the form.', 'danger');
          return;
        }

        var submitBtn = currentForm.querySelector('button[type="submit"]');
        if (submitBtn) {
          submitBtn.disabled = true;
          var originalText = submitBtn.innerHTML;
          submitBtn.innerHTML = '<span style="display:inline-block;width:16px;height:16px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;animation:spin 0.6s linear infinite;"></span> Sending...';

          var style = document.createElement('style');
          style.textContent = '@keyframes spin{to{transform:rotate(360deg)}}';
          document.head.appendChild(style);

          var formData = new FormData(currentForm);
          var data = {};
          formData.forEach(function(value, key) {
            data[key] = value;
          });

          setTimeout(function() {
            app.notify('Your message has been sent successfully!', 'success');
            currentForm.reset();
            currentForm.classList.remove('was-validated');
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;

            setTimeout(function() {
              window.location.href = '/thank_you.html';
            }, 1500);
          }, 1500);
        }
      });
    }
  }

  function initPrivacyModal() {
    if (app.privacyModalInit) return;
    app.privacyModalInit = true;

    var privacyLinks = document.querySelectorAll('a[href*="privacy"], a[href*="Privacy"]');

    for (var i = 0; i < privacyLinks.length; i++) {
      var link = privacyLinks[i];
      var href = link.getAttribute('href');

      if (href && (href.includes('privacy') || href.includes('Privacy')) && !href.startsWith('http')) {
        link.addEventListener('click', function(e) {
          var clickedHref = this.getAttribute('href');
          if (clickedHref && clickedHref.startsWith('#')) {
            return;
          }
        });
      }
    }
  }

  function initCountUp() {
    if (app.countUpInit) return;
    app.countUpInit = true;

    var statElements = document.querySelectorAll('[data-count], .c-stat__value');

    if (statElements.length === 0) return;

    function animateCount(element) {
      var target = parseInt(element.getAttribute('data-count') || element.textContent.replace(/D/g, ''));
      if (isNaN(target)) return;

      var duration = 2000;
      var start = 0;
      var increment = target / (duration / 16);
      var current = start;

      var timer = setInterval(function() {
        current += increment;
        if (current >= target) {
          element.textContent = target;
          clearInterval(timer);
        } else {
          element.textContent = Math.floor(current);
        }
      }, 16);
    }

    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    for (var i = 0; i < statElements.length; i++) {
      observer.observe(statElements[i]);
    }
  }

  function initRippleEffect() {
    if (app.rippleInit) return;
    app.rippleInit = true;

    var buttons = document.querySelectorAll('.btn, .c-button, button');

    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function(e) {
        var button = this;
        var ripple = document.createElement('span');
        var rect = button.getBoundingClientRect();
        var size = Math.max(rect.width, rect.height);
        var x = e.clientX - rect.left - size / 2;
        var y = e.clientY - rect.top - size / 2;

        ripple.style.cssText = 'position:absolute;border-radius:50%;background:rgba(255,255,255,0.6);width:' + size + 'px;height:' + size + 'px;left:' + x + 'px;top:' + y + 'px;pointer-events:none;transform:scale(0);animation:ripple 0.6s ease-out;';

        if (button.style.position !== 'absolute' && button.style.position !== 'relative') {
          button.style.position = 'relative';
        }
        button.style.overflow = 'hidden';

        var style = document.createElement('style');
        style.textContent = '@keyframes ripple{to{transform:scale(4);opacity:0;}}';
        if (!document.querySelector('style[data-ripple]')) {
          style.setAttribute('data-ripple', 'true');
          document.head.appendChild(style);
        }

        button.appendChild(ripple);

        setTimeout(function() {
          ripple.remove();
        }, 600);
      });
    }
  }

  function initHeaderScroll() {
    if (app.headerScrollInit) return;
    app.headerScrollInit = true;

    var header = document.querySelector('.l-header, header');
    if (!header) return;

    function updateHeader() {
      if (window.scrollY > 50) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    }

    window.addEventListener('scroll', throttle(updateHeader, 100));
    updateHeader();
  }

  app.init = function() {
    if (app.initialized) return;
    app.initialized = true;

    initBurgerMenu();
    initSmoothScroll();
    initScrollSpy();
    initActiveMenu();
    initScrollToTop();
    initImages();
    initForms();
    initPrivacyModal();
    initCountUp();
    initRippleEffect();
    initHeaderScroll();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', app.init);
  } else {
    app.init();
  }

})();
