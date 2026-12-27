"use client";

import React, { useState, useId, useRef, useEffect, useCallback } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AlertCircle, Loader2, Check, ArrowRight, ChevronDown } from "lucide-react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

interface FormValues {
  name: string;
  email: string;
  projectType: string;
  message: string;
  _gotcha: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

type FieldKey = "name" | "projectType" | "message" | "email";

interface ScopeOption {
  label: string;
  value: string;
}

const SCOPE_OPTIONS: ScopeOption[] = [
  { label: "a website", value: "Website Development" },
  { label: "a mobile app", value: "Frontend Architecture" },
  { label: "a UI design", value: "Design System / UI Engineering" },
  { label: "an interactive site", value: "Interactive Portfolio / Motion" },
  { label: "a store", value: "E-Commerce & Arabic RTL" },
];

// Small hero geometric shapes popped at the end of each completed blank
function CompletionShape({ kind }: { kind: FieldKey }) {
  switch (kind) {
    case "name":
      return (
        <svg viewBox="0 0 28 28" className="w-[0.42em] h-[0.42em] inline-block align-middle overflow-visible">
          <circle cx="14" cy="14" r="11" fill="none" stroke="#F3F2E9" strokeWidth="2.2" />
          <circle cx="14" cy="14" r="4.5" fill="#541B0D" />
        </svg>
      );
    case "projectType":
      return (
        <svg viewBox="0 0 28 28" className="w-[0.42em] h-[0.42em] inline-block align-middle overflow-visible">
          <polygon points="14,2 25,8.5 25,19.5 14,26 3,19.5 3,8.5" fill="#541B0D" />
          <circle cx="14" cy="14" r="3" fill="#F3F2E9" />
        </svg>
      );
    case "message":
      return (
        <svg viewBox="0 0 28 24" className="w-[0.45em] h-[0.38em] inline-block align-middle overflow-visible">
          <polygon points="2,21 11,4 20,21" fill="#541B0D" />
          <polygon points="11,22 19,8 27,22" fill="none" stroke="#F3F2E9" strokeWidth="2" />
        </svg>
      );
    case "email":
      return (
        <svg viewBox="0 0 24 28" className="w-[0.36em] h-[0.42em] inline-block align-middle overflow-visible">
          <rect x="2" y="6" width="4" height="18" fill="#541B0D" />
          <rect x="10" y="2" width="4" height="22" fill="#F3F2E9" />
          <rect x="18" y="10" width="4" height="14" fill="#541B0D" />
        </svg>
      );
  }
}

export default function ContactForm() {
  const isReducedMotion = usePrefersReducedMotion();

  const nameId = useId();
  const projectTypeId = useId();
  const messageId = useId();
  const emailId = useId();
  const radiogroupId = useId();

  const [values, setValues] = useState<FormValues>({
    name: "",
    email: "",
    projectType: SCOPE_OPTIONS[0].value,
    message: "",
    _gotcha: "",
  });

  const [scopeLabel, setScopeLabel] = useState<string>(SCOPE_OPTIONS[0].label);
  const [scopeRollKey, setScopeRollKey] = useState(0);
  const [focusedField, setFocusedField] = useState<FieldKey | null>(null);
  const [scopeOpen, setScopeOpen] = useState(false);
  const [scopePicked, setScopePicked] = useState(false);

  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFolding, setIsFolding] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Refs
  const formRef = useRef<HTMLFormElement>(null);
  const sentenceWrapRef = useRef<HTMLDivElement>(null);
  const foldShapeRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nameRef = useRef<HTMLInputElement>(null);
  const scopeBtnRef = useRef<HTMLButtonElement>(null);
  const scopeRowRef = useRef<HTMLDivElement>(null);
  const radioRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const isTypingRef = useRef(false);

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const isNameComplete = values.name.trim().length >= 2;
  const isScopeComplete = scopePicked;
  const isMessageComplete = values.message.trim().length >= 10;
  const isEmailComplete = emailRegex.test(values.email.trim());

  const blanksLeft =
    (isNameComplete ? 0 : 1) +
    (isMessageComplete ? 0 : 1) +
    (isEmailComplete ? 0 : 1);
  const isReady = blanksLeft === 0;
  const progressText = isReady
    ? "Ready to send"
    : blanksLeft === 1
      ? "1 blank left"
      : `${blanksLeft} blanks left`;

  useEffect(() => {
    isTypingRef.current = focusedField !== null || scopeOpen;
  }, [focusedField, scopeOpen]);

  const resizeTextarea = useCallback(() => {
    const el = messageRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, []);

  useEffect(() => {
    resizeTextarea();
  }, [values.message, resizeTextarea]);

  // Soft one-time scroll reveal (never while typing)
  useEffect(() => {
    if (isReducedMotion || isSubmitted) return;
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const lines = lineRefs.current.filter(
        (el): el is HTMLDivElement => el !== null
      );
      if (!lines.length || !formRef.current) return;

      gsap.set(lines, { y: 22, opacity: 0 });
      ScrollTrigger.create({
        trigger: formRef.current,
        start: "top 88%",
        once: true,
        onEnter: () => {
          if (isTypingRef.current) {
            gsap.set(lines, { y: 0, opacity: 1 });
            return;
          }
          gsap.to(lines, {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform",
            onComplete: () => {
              // One gentle nudge on the service blank when the form first appears
              if (scopeBtnRef.current) {
                gsap.fromTo(
                  scopeBtnRef.current,
                  { scale: 1, y: 0 },
                  {
                    scale: 1.05,
                    y: -3,
                    duration: 0.22,
                    yoyo: true,
                    repeat: 1,
                    ease: "power2.out",
                    clearProps: "transform",
                  }
                );
              }
            },
          });
        },
      });
    }, formRef);

    return () => ctx.revert();
  }, [isReducedMotion, isSubmitted]);

  // Close scope row on Escape or outside click
  useEffect(() => {
    if (!scopeOpen) return;

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        scopeRowRef.current &&
        !scopeRowRef.current.contains(target) &&
        scopeBtnRef.current &&
        !scopeBtnRef.current.contains(target)
      ) {
        setScopeOpen(false);
        setFocusedField((prev) => (prev === "projectType" ? null : prev));
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setScopeOpen(false);
        scopeBtnRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [scopeOpen]);

  // Rise options in one by one when row opens
  useEffect(() => {
    if (!scopeOpen || isReducedMotion || !scopeRowRef.current) return;
    const items = scopeRowRef.current.querySelectorAll(".scope-radio-item");
    gsap.fromTo(
      items,
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.36,
        stagger: 0.045,
        ease: "power3.out",
        clearProps: "transform,opacity",
      }
    );
  }, [scopeOpen, isReducedMotion]);

  const selectScope = (option: ScopeOption) => {
    setValues((prev) => ({ ...prev, projectType: option.value }));
    setScopeLabel(option.label);
    setScopeRollKey((k) => k + 1);
    setScopePicked(true);
    setScopeOpen(false);
    // Move focus cleanly to the next blank
    setTimeout(() => {
      messageRef.current?.focus();
    }, 60);
  };

  const handleScopeTriggerKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>
  ) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      if (!scopeOpen) {
        setScopeOpen(true);
        setFocusedField("projectType");
      }
      const selectedIdx = Math.max(
        0,
        SCOPE_OPTIONS.findIndex((o) => o.value === values.projectType)
      );
      setTimeout(() => radioRefs.current[selectedIdx]?.focus(), 30);
    } else if (e.key === "Enter" && !scopeOpen) {
      e.preventDefault();
      messageRef.current?.focus();
    } else if (e.key === " ") {
      e.preventDefault();
      setScopeOpen((o) => !o);
      setFocusedField("projectType");
    }
  };

  const handleRadioKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      const next = (idx + 1) % SCOPE_OPTIONS.length;
      radioRefs.current[next]?.focus();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      const prev = (idx - 1 + SCOPE_OPTIONS.length) % SCOPE_OPTIONS.length;
      radioRefs.current[prev]?.focus();
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      selectScope(SCOPE_OPTIONS[idx]);
    }
  };

  const handleNameKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      scopeBtnRef.current?.focus();
    }
  };

  const handleMessageKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      emailRef.current?.focus();
    }
  };

  const validate = (): FormErrors => {
    const errs: FormErrors = {};

    if (!values.name.trim()) {
      errs.name = "Your name: please enter your name.";
    } else if (values.name.trim().length < 2) {
      errs.name = "Your name: must be at least 2 characters.";
    }

    if (!values.message.trim()) {
      errs.message = "Project details: please share a few details about the idea.";
    } else if (values.message.trim().length < 10) {
      errs.message = "Project details: must be at least 10 characters.";
    }

    if (!values.email.trim()) {
      errs.email = "Email: please enter your email address.";
    } else if (!emailRegex.test(values.email.trim())) {
      errs.email = "Email: please provide a valid email address.";
    }

    setErrors(errs);
    return errs;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));

    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name as keyof FormErrors];
        return next;
      });
    }
    if (submitError) setSubmitError(null);
  };

  const playSuccessFoldAndFly = (done: () => void) => {
    if (isReducedMotion || !sentenceWrapRef.current || !foldShapeRef.current) {
      done();
      return;
    }

    setIsFolding(true);
    const tl = gsap.timeline({ onComplete: done });

    tl.to(sentenceWrapRef.current, {
      scale: 0.08,
      opacity: 0,
      rotation: -14,
      duration: 0.48,
      ease: "power3.in",
    });

    tl.fromTo(
      foldShapeRef.current,
      { scale: 0.25, opacity: 0, rotation: 0 },
      { scale: 1.15, opacity: 1, rotation: 90, duration: 0.28, ease: "back.out(2)" },
      "-=0.12"
    );

    tl.to(foldShapeRef.current, {
      x: 260,
      y: -260,
      rotation: 240,
      scale: 0.4,
      opacity: 0,
      duration: 0.52,
      ease: "power3.in",
    });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setHasAttemptedSubmit(true);

    const errs = validate();
    const errorOrder: (keyof FormErrors)[] = ["name", "message", "email"];
    const firstErrorKey = errorOrder.find((k) => Boolean(errs[k]));

    if (firstErrorKey) {
      if (firstErrorKey === "name") nameRef.current?.focus();
      else if (firstErrorKey === "message") messageRef.current?.focus();
      else if (firstErrorKey === "email") emailRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const accessKey =
        process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY ||
        "591af481-3750-43b1-bfe2-80ccf2c637d3";

      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          name: values.name.trim(),
          email: values.email.trim(),
          subject: `[Portfolio Inquiry] ${values.name.trim()} — ${values.projectType}`,
          from_name: "Khaled Amr Portfolio",
          project_scope: values.projectType,
          message: values.message.trim(),
          botcheck: values._gotcha || "",
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        playSuccessFoldAndFly(() => {
          setIsFolding(false);
          setIsSubmitted(true);
          setHasAttemptedSubmit(false);
          setErrors({});
          setScopePicked(false);
          setScopeLabel(SCOPE_OPTIONS[0].label);
          setValues({
            name: "",
            email: "",
            projectType: SCOPE_OPTIONS[0].value,
            message: "",
            _gotcha: "",
          });
        });
      } else {
        setSubmitError(
          data.message ||
            "Unable to deliver your message right now. Please email kaled.amr0210@gmail.com directly."
        );
      }
    } catch {
      setSubmitError(
        "Network error while sending message. Please try again or email kaled.amr0210@gmail.com directly."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const lineDimCls = (lineKey: FieldKey) =>
    focusedField && focusedField !== lineKey
      ? "opacity-40 transition-opacity duration-200"
      : "opacity-100 transition-opacity duration-200";

  const errorList = hasAttemptedSubmit
    ? (["name", "message", "email"] as const)
        .map((k) => errors[k])
        .filter((msg): msg is string => Boolean(msg))
    : [];

  if (isSubmitted) {
    return (
      <div
        role="status"
        className="w-full py-12 sm:py-16 border-y border-[#F3F2E9]/35 space-y-6"
      >
        <div className="inline-flex items-center gap-2.5 font-sans text-[15px] uppercase tracking-[0.12em] text-[#F3F2E9] font-semibold">
          <Check className="w-5 h-5" />
          <span>Sent</span>
        </div>

        <h3 className="font-inter-tight font-semibold tracking-[-0.025em] leading-[1.08] text-[#F3F2E9] text-[clamp(2rem,4vw,3.6rem)] max-w-[22ch]">
          Thanks for reaching out. Your note is on my desk and I will reply shortly.
        </h3>

        <button
          type="button"
          onClick={() => setIsSubmitted(false)}
          className="inline-flex items-center gap-3 px-8 py-4 rounded-none bg-[#F3F2E9] text-[#541B0D] hover:bg-[#541B0D] hover:text-[#F3F2E9] font-inter-tight font-semibold text-[16px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F3F2E9]"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      noValidate
      className="relative w-full space-y-7 sm:space-y-8"
    >
      {/* Honeypot anti-spam field */}
      <input
        type="text"
        name="_gotcha"
        value={values._gotcha}
        onChange={handleChange}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      {/* Flying Hero Shape shown during success fold */}
      <div
        ref={foldShapeRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 ${
          isFolding ? "block" : "hidden"
        }`}
      >
        <svg viewBox="0 0 96 96" className="w-24 h-24 overflow-visible">
          <polygon points="48,6 86,27 86,69 48,90 10,69 10,27" fill="#541B0D" stroke="#F3F2E9" strokeWidth="3" />
          <polygon points="48,22 70,48 48,74 26,48" fill="#F3F2E9" />
        </svg>
      </div>

      {/* Four fixed sentence lines, balanced to fit cleanly inside 1366x768 */}
      <div
        ref={sentenceWrapRef}
        style={{ fontSize: "clamp(26px, 3.6vw, 56px)" }}
        className="w-full font-inter-tight font-medium leading-[1.3] tracking-[-0.028em] text-[#F3F2E9] flex flex-col gap-3.5 sm:gap-4 will-change-transform"
      >
        {/* LINE 1: Hi Khaled, I'm [your name]. */}
        <div
          ref={(el) => {
            lineRefs.current[0] = el;
          }}
          className={`flex flex-col md:flex-row md:items-baseline md:whitespace-nowrap gap-1 md:gap-0 will-change-transform ${lineDimCls("name")}`}
        >
          <span className="shrink-0">Hi Khaled, I&apos;m&nbsp;</span>
          <span className="relative inline-flex items-baseline max-w-full">
            <label htmlFor={nameId} className="sr-only">
              Your name
            </label>
            <span
              data-value={values.name || "your name"}
              className="relative inline-grid items-baseline min-w-[4ch] after:content-[attr(data-value)] after:invisible after:whitespace-pre after:col-start-1 after:row-start-1 after:px-[0.18em]"
            >
              <input
                ref={nameRef}
                id={nameId}
                name="name"
                type="text"
                autoComplete="name"
                value={values.name}
                onChange={handleChange}
                onKeyDown={handleNameKeyDown}
                onFocus={() => setFocusedField("name")}
                onBlur={() => setFocusedField(null)}
                placeholder="your name"
                aria-invalid={hasAttemptedSubmit && Boolean(errors.name)}
                className={`ka-inline-input col-start-1 row-start-1 w-full rounded-none px-[0.18em] py-[0.02em] border-0 focus:outline-none transition-colors duration-200 ${
                  focusedField === "name"
                    ? "bg-[#F3F2E9] text-[#541B0D] placeholder:text-[#541B0D]/45"
                    : "bg-[#F3F2E9]/14 text-[#F3F2E9] placeholder:text-[#F3F2E9]/55"
                }`}
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute left-0 right-0 bottom-0 h-[3px] bg-[#F3F2E9] origin-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isNameComplete ? "scale-x-100" : "scale-x-0"
                }`}
              />
            </span>
            {isNameComplete && (
              <span
                aria-hidden="true"
                className="ml-[0.14em] shrink-0 animate-[shapePop_0.34s_cubic-bezier(0.34,1.56,0.64,1)_both]"
              >
                <CompletionShape kind="name" />
              </span>
            )}
          </span>
          <span className="shrink-0 hidden md:inline">.</span>
        </div>

        {/* LINE 2: I need [a website]. + INLINE IN-FLOW EXPANDING RADIO ROW */}
        <div
          ref={(el) => {
            lineRefs.current[1] = el;
          }}
          className={`flex flex-col will-change-transform ${lineDimCls("projectType")}`}
        >
          <div className="flex flex-col md:flex-row md:items-baseline md:whitespace-nowrap gap-1 md:gap-0">
            <span className="shrink-0">I need&nbsp;</span>
            <span className="relative inline-flex items-baseline max-w-full">
              <span id={`${projectTypeId}-label`} className="sr-only">
                Project scope
              </span>
              <span className="relative inline-flex flex-col items-start align-baseline">
                <span className="relative inline-block overflow-hidden align-baseline">
                  <button
                    ref={scopeBtnRef}
                    id={projectTypeId}
                    type="button"
                    aria-labelledby={`${projectTypeId}-label`}
                    aria-expanded={scopeOpen}
                    aria-controls={radiogroupId}
                    onClick={() => {
                      setScopeOpen((o) => {
                        const next = !o;
                        setFocusedField(next ? "projectType" : null);
                        return next;
                      });
                    }}
                    onFocus={() => setFocusedField("projectType")}
                    onBlur={() => {
                      if (!scopeOpen) setFocusedField(null);
                    }}
                    onKeyDown={handleScopeTriggerKeyDown}
                    className={`min-w-[4ch] inline-flex items-center gap-[0.18em] text-left rounded-none px-[0.2em] py-[0.02em] border-0 focus:outline-none transition-[background-color,color,box-shadow] duration-200 cursor-pointer ${
                      focusedField === "projectType" || scopeOpen
                        ? "bg-[#F3F2E9] text-[#541B0D]"
                        : "bg-[#F3F2E9]/16 text-[#F3F2E9] hover:bg-[#F3F2E9]/28 hover:ring-1 hover:ring-[#F3F2E9]/50"
                    }`}
                  >
                    <span
                      key={scopeRollKey}
                      className={`inline-block ${
                        scopeRollKey > 0
                          ? "animate-[wordRollIn_0.34s_cubic-bezier(0.22,1,0.36,1)_both]"
                          : ""
                      }`}
                    >
                      {scopeLabel}
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`w-[0.52em] h-[0.52em] shrink-0 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        scopeOpen ? "rotate-180" : "rotate-0"
                      }`}
                    />
                  </button>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute left-0 right-0 bottom-0 h-[3px] bg-[#F3F2E9] origin-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isScopeComplete ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </span>
                {!scopePicked && (
                  <span className="font-sans text-[12px] tracking-[0.03em] leading-none text-[#F3F2E9]/72 mt-1.5 select-none">
                    tap to choose
                  </span>
                )}
              </span>

              {isScopeComplete && (
                <span
                  aria-hidden="true"
                  className="ml-[0.14em] shrink-0 animate-[shapePop_0.34s_cubic-bezier(0.34,1.56,0.64,1)_both]"
                >
                  <CompletionShape kind="projectType" />
                </span>
              )}
            </span>
            <span className="shrink-0 hidden md:inline">.</span>
          </div>

          {/* Smooth in-flow radio group row pushing lines below down (NO floating overlap) */}
          <div
            ref={scopeRowRef}
            className={`grid transition-[grid-template-rows,opacity] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              scopeOpen
                ? "grid-rows-[1fr] opacity-100"
                : "grid-rows-[0fr] opacity-0 pointer-events-none"
            }`}
          >
            <div className="overflow-hidden">
              <div
                id={radiogroupId}
                role="radiogroup"
                aria-labelledby={`${projectTypeId}-label`}
                className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-4 pb-3 border-y border-[#F3F2E9]/25 my-2"
              >
                {SCOPE_OPTIONS.map((opt, idx) => {
                  const isSelected = values.projectType === opt.value;
                  return (
                    <button
                      key={opt.value}
                      ref={(el) => {
                        radioRefs.current[idx] = el;
                      }}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      tabIndex={scopeOpen ? 0 : -1}
                      onClick={() => selectScope(opt)}
                      onKeyDown={(e) => handleRadioKeyDown(e, idx)}
                      className={`scope-radio-item group relative px-[0.22em] py-[0.06em] text-[0.7em] font-inter-tight font-medium leading-[1.15] tracking-[-0.02em] rounded-none cursor-pointer transition-colors duration-200 focus:outline-none ${
                        isSelected
                          ? "bg-[#F3F2E9] text-[#541B0D]"
                          : "bg-transparent text-[#F3F2E9]"
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none absolute left-0 right-0 bottom-0 h-[3px] bg-[#F3F2E9] origin-left transition-transform duration-200 ${
                          isSelected
                            ? "scale-x-0"
                            : "scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* LINE 3: The idea is [something great]. */}
        <div
          ref={(el) => {
            lineRefs.current[2] = el;
          }}
          className={`flex flex-col md:flex-row md:items-baseline gap-1 md:gap-0 will-change-transform ${lineDimCls("message")}`}
        >
          <span className="shrink-0 md:whitespace-nowrap">The idea is&nbsp;</span>
          <span className="relative inline-flex items-baseline flex-wrap sm:flex-nowrap max-w-full">
            <label htmlFor={messageId} className="sr-only">
              Project details
            </label>
            <span
              data-value={values.message || "something great"}
              className="relative inline-grid items-baseline min-w-[4ch] max-w-full md:max-w-[34ch] after:content-[attr(data-value)] after:invisible after:whitespace-pre-wrap after:break-words after:col-start-1 after:row-start-1 after:px-[0.18em]"
            >
              <textarea
                ref={messageRef}
                id={messageId}
                name="message"
                rows={1}
                value={values.message}
                onChange={handleChange}
                onKeyDown={handleMessageKeyDown}
                onFocus={() => setFocusedField("message")}
                onBlur={() => setFocusedField(null)}
                placeholder="something great"
                aria-invalid={hasAttemptedSubmit && Boolean(errors.message)}
                className={`col-start-1 row-start-1 w-full rounded-none px-[0.18em] py-[0.02em] border-0 focus:outline-none transition-colors duration-200 resize-none overflow-hidden leading-[1.24] ${
                  focusedField === "message"
                    ? "bg-[#F3F2E9] text-[#541B0D] placeholder:text-[#541B0D]/45"
                    : "bg-[#F3F2E9]/14 text-[#F3F2E9] placeholder:text-[#F3F2E9]/55"
                }`}
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute left-0 right-0 bottom-0 h-[3px] bg-[#F3F2E9] origin-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isMessageComplete ? "scale-x-100" : "scale-x-0"
                }`}
              />
            </span>
            {isMessageComplete && (
              <span
                aria-hidden="true"
                className="ml-[0.14em] shrink-0 animate-[shapePop_0.34s_cubic-bezier(0.34,1.56,0.64,1)_both]"
              >
                <CompletionShape kind="message" />
              </span>
            )}
          </span>
          <span className="shrink-0 hidden md:inline">.</span>
        </div>

        {/* LINE 4: Reach me at [your email]. */}
        <div
          ref={(el) => {
            lineRefs.current[3] = el;
          }}
          className={`flex flex-col md:flex-row md:items-baseline md:whitespace-nowrap gap-1 md:gap-0 will-change-transform ${lineDimCls("email")}`}
        >
          <span className="shrink-0">Reach me at&nbsp;</span>
          <span className="relative inline-flex items-baseline max-w-full">
            <label htmlFor={emailId} className="sr-only">
              Email address
            </label>
            <span
              data-value={values.email || "your email"}
              className="relative inline-grid items-baseline min-w-[4ch] after:content-[attr(data-value)] after:invisible after:whitespace-pre after:col-start-1 after:row-start-1 after:px-[0.18em]"
            >
              <input
                ref={emailRef}
                id={emailId}
                name="email"
                type="email"
                autoComplete="email"
                value={values.email}
                onChange={handleChange}
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField(null)}
                placeholder="your email"
                aria-invalid={hasAttemptedSubmit && Boolean(errors.email)}
                className={`ka-inline-input col-start-1 row-start-1 w-full rounded-none px-[0.18em] py-[0.02em] border-0 focus:outline-none transition-colors duration-200 ${
                  focusedField === "email"
                    ? "bg-[#F3F2E9] text-[#541B0D] placeholder:text-[#541B0D]/45"
                    : "bg-[#F3F2E9]/14 text-[#F3F2E9] placeholder:text-[#F3F2E9]/55"
                }`}
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute left-0 right-0 bottom-0 h-[3px] bg-[#F3F2E9] origin-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isEmailComplete ? "scale-x-100" : "scale-x-0"
                }`}
              />
            </span>
            {isEmailComplete && (
              <span
                aria-hidden="true"
                className="ml-[0.14em] shrink-0 animate-[shapePop_0.34s_cubic-bezier(0.34,1.56,0.64,1)_both]"
              >
                <CompletionShape kind="email" />
              </span>
            )}
          </span>
          <span className="shrink-0 hidden md:inline">.</span>
        </div>
      </div>

      {/* Plain-text validation errors under the sentence */}
      {errorList.length > 0 && (
        <div role="alert" className="space-y-1 text-[#F3F2E9] font-sans text-[15px]">
          {errorList.map((msg) => (
            <p key={msg} className="leading-[1.4]">
              — {msg}
            </p>
          ))}
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="flex items-start gap-3 p-4 bg-[#541B0D] text-[#F3F2E9] font-sans text-[15px]"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Progress counter (Inter, 16px) + full-width "Send it" bar */}
      <div className="space-y-3 pt-1">
        <p
          aria-live="polite"
          className="font-sans text-[16px] text-[#F3F2E9]/90"
        >
          {progressText}
        </p>

        <button
          type="submit"
          disabled={isSubmitting || isFolding}
          className={`group relative w-full py-5 sm:py-6 px-8 rounded-none border-2 overflow-hidden cursor-pointer transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F3F2E9] ${
            isReady
              ? "border-[#F3F2E9] opacity-100"
              : "border-[#F3F2E9]/55 opacity-60 hover:opacity-85"
          }`}
        >
          <span
            aria-hidden="true"
            className={`absolute inset-0 bg-[#F3F2E9] origin-left transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isReady ? "scale-x-100" : "scale-x-0"
            }`}
          />

          <span
            className={`relative z-10 inline-flex items-center justify-center gap-3 font-inter-tight font-semibold tracking-[-0.02em] text-[clamp(1.35rem,2.4vw,2rem)] transition-colors duration-300 ${
              isReady ? "text-[#541B0D]" : "text-[#F3F2E9]"
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              <>
                <span>Send it</span>
                <ArrowRight className="w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-250 group-hover:translate-x-1.5" />
              </>
            )}
          </span>
        </button>
      </div>

      {/* Local keyframes for completion pop & vertical word roll into blank */}
      <style jsx>{`
        @keyframes shapePop {
          0% {
            transform: scale(0) rotate(-35deg);
            opacity: 0;
          }
          100% {
            transform: scale(1) rotate(0deg);
            opacity: 1;
          }
        }
        @keyframes wordRollIn {
          0% {
            transform: translateY(105%);
            opacity: 0;
          }
          100% {
            transform: translateY(0%);
            opacity: 1;
          }
        }
      `}</style>
    </form>
  );
}
