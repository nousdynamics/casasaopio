(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    initCarousel();
    initAccordion();
    initContactForm();
    initSmoothScroll();
  });

  function initCarousel() {
    const wrapper = document.querySelector(".elementor-image-carousel-wrapper.swiper");
    if (!wrapper || typeof Swiper === "undefined") return;

    const nextEl = wrapper.querySelector(".elementor-swiper-button-next");
    const prevEl = wrapper.querySelector(".elementor-swiper-button-prev");
    const widget = wrapper.closest(".elementor-widget-image-carousel");

    const pagination = document.createElement("div");
    pagination.className = "carousel-pagination";
    pagination.setAttribute("role", "tablist");
    pagination.setAttribute("aria-label", "Slides de depoimentos");

    const slideCount = wrapper.querySelectorAll(".swiper-slide").length;
    for (let i = 0; i < slideCount; i += 1) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-pagination__dot";
      dot.setAttribute("aria-label", `Ir para depoimento ${i + 1}`);
      dot.dataset.index = String(i);
      pagination.appendChild(dot);
    }

    if (widget) {
      widget.appendChild(pagination);
    } else {
      wrapper.after(pagination);
    }

    const dots = pagination.querySelectorAll(".carousel-pagination__dot");

    const swiper = new Swiper(wrapper, {
      slidesPerView: 1,
      spaceBetween: 32,
      loop: slideCount > 1,
      speed: 500,
      autoplay: {
        delay: 5000,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      },
      navigation: {
        nextEl,
        prevEl,
      },
      on: {
        init(s) {
          updateDots(s, dots);
        },
        slideChange(s) {
          updateDots(s, dots);
        },
      },
    });

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const index = Number(dot.dataset.index);
        if (swiper.params.loop) {
          swiper.slideToLoop(index);
        } else {
          swiper.slideTo(index);
        }
        swiper.autoplay.start();
      });
    });
  }

  function updateDots(swiper, dots) {
    const index = swiper.params.loop ? swiper.realIndex : swiper.activeIndex;
    dots.forEach((dot, i) => {
      const isActive = i === index;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-selected", isActive ? "true" : "false");
    });
  }

  function initAccordion() {
    const items = document.querySelectorAll(".e-n-accordion-item");

    items.forEach((item) => {
      item.addEventListener("toggle", () => {
        if (!item.open) return;

        items.forEach((other) => {
          if (other !== item && other.open) {
            other.open = false;
          }
        });
      });
    });
  }

  function initContactForm() {
    const form = document.querySelector(".elementor-form");
    if (!form) return;

    const phoneInput = form.querySelector('input[type="tel"]');
    const emailInput = form.querySelector('input[type="email"]');
    const nameInput = form.querySelector('input[type="text"]');
    const submitBtn = form.querySelector('button[type="submit"]');

    if (phoneInput) {
      phoneInput.addEventListener("input", () => {
        phoneInput.value = formatPhone(phoneInput.value);
        validateField(phoneInput, validatePhone);
      });
      phoneInput.addEventListener("blur", () => validateField(phoneInput, validatePhone));
    }

    if (emailInput) {
      emailInput.addEventListener("blur", () => validateField(emailInput, validateEmail));
      emailInput.addEventListener("input", () => clearFieldError(emailInput));
    }

    if (nameInput) {
      nameInput.addEventListener("blur", () => validateField(nameInput, validateName));
      nameInput.addEventListener("input", () => clearFieldError(nameInput));
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const feedback = getFeedbackEl(form);
      const fieldsValid = [
        nameInput ? validateField(nameInput, validateName) : true,
        phoneInput ? validateField(phoneInput, validatePhone) : true,
        emailInput ? validateField(emailInput, validateEmail) : true,
      ].every(Boolean);

      if (!fieldsValid) {
        showFeedback(feedback, "Verifique os campos destacados.", "error");
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.querySelector(".elementor-button-text").textContent = "ENVIANDO…";
      }

      await wait(800);

      showFeedback(feedback, "Mensagem enviada com sucesso! Entraremos em contato em breve.", "success");
      form.reset();
      clearAllFieldStates(form);

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.querySelector(".elementor-button-text").textContent = "ENVIAR";
      }
    });
  }

  function getFeedbackEl(form) {
    let feedback = form.querySelector(".form-feedback");
    if (!feedback) {
      feedback = document.createElement("p");
      feedback.className = "form-feedback";
      feedback.setAttribute("role", "status");
      feedback.setAttribute("aria-live", "polite");
      form.appendChild(feedback);
    }
    return feedback;
  }

  function showFeedback(el, text, type) {
    el.textContent = text;
    el.className = `form-feedback form-feedback--${type}`;
  }

  function getFieldGroup(input) {
    return input.closest(".elementor-field-group");
  }

  function setFieldError(input, message) {
    const group = getFieldGroup(input);
    if (!group) return;

    group.classList.add("is-invalid");
    group.classList.remove("is-valid");

    let errorEl = group.querySelector(".field-error");
    if (!errorEl) {
      errorEl = document.createElement("span");
      errorEl.className = "field-error";
      errorEl.setAttribute("role", "alert");
      group.appendChild(errorEl);
    }
    errorEl.textContent = message;
  }

  function clearFieldError(input) {
    const group = getFieldGroup(input);
    if (!group) return;

    group.classList.remove("is-invalid");
    const errorEl = group.querySelector(".field-error");
    if (errorEl) errorEl.remove();
  }

  function setFieldValid(input) {
    const group = getFieldGroup(input);
    if (!group) return;

    group.classList.remove("is-invalid");
    group.classList.add("is-valid");
    const errorEl = group.querySelector(".field-error");
    if (errorEl) errorEl.remove();
  }

  function validateField(input, validator) {
    const result = validator(input.value.trim());
    if (result === true) {
      setFieldValid(input);
      return true;
    }
    setFieldError(input, result);
    return false;
  }

  function validateName(value) {
    if (!value) return "Informe seu nome.";
    if (value.length < 2) return "Nome muito curto.";
    return true;
  }

  function validatePhone(value) {
    const digits = value.replace(/\D/g, "");
    if (!digits) return "Informe seu telefone.";
    if (digits.length < 10) return "Telefone incompleto.";
    return true;
  }

  function validateEmail(value) {
    if (!value) return "Informe seu e-mail.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "E-mail inválido.";
    return true;
  }

  function formatPhone(value) {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) {
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    }
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }

  function clearAllFieldStates(form) {
    form.querySelectorAll(".elementor-field-group").forEach((group) => {
      group.classList.remove("is-invalid", "is-valid");
      const errorEl = group.querySelector(".field-error");
      if (errorEl) errorEl.remove();
    });
  }

  function wait(ms) {
    return new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
  }

  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (event) => {
        const targetId = anchor.getAttribute("href");
        if (!targetId || targetId === "#") return;

        const target = document.querySelector(targetId);
        if (!target) return;

        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }
})();
