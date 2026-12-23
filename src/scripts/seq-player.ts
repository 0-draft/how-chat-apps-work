import type { ArrowGeom } from "../lib/layout";
import { clamp, stepFromHash } from "../lib/player";
import type { StepKind } from "../lib/sequences/types";

type Arrow = ArrowGeom & { kind: StepKind };

const WIDE = "(min-width: 960px)";
const MOTION = "(prefers-reduced-motion: no-preference)";
const PLAY_MS = 2600;

const whoClass = (el: Element | undefined) =>
  [...(el?.classList ?? [])].find((c) => c.startsWith("who--")) ?? "";

export class SeqPlayer extends HTMLElement {
  #arrows: Arrow[] = [];
  #steps: SVGElement[] = [];
  #rows: SVGElement[] = [];
  #cards: HTMLElement[] = [];
  #current = -1;
  #timer: number | undefined;
  #anim: Animation | undefined;
  #resize: ResizeObserver | undefined;
  #width = 0;
  #wide = window.matchMedia(WIDE);
  #abort = new AbortController();
  #userStop: AbortController | undefined;

  get #id(): string {
    return this.dataset.seq ?? "";
  }

  get count(): number {
    return this.#cards.length;
  }

  get step(): number {
    return this.#current;
  }

  connectedCallback(): void {
    this.#arrows = JSON.parse(this.dataset.arrows ?? "[]") as Arrow[];
    this.#steps = [...this.querySelectorAll<SVGElement>("a.step")];
    this.#rows = [...this.querySelectorAll<SVGElement>(".row")];
    this.#cards = [...this.querySelectorAll<HTMLElement>(".card")];
    this.#abort = new AbortController();
    this.#current = -1;
    const signal = this.#abort.signal;

    this.classList.add("is-live");
    this.#q("[data-act=prev]")?.addEventListener("click", () => this.#user(this.#current - 1), {
      signal,
    });
    this.#q("[data-act=next]")?.addEventListener("click", () => this.#user(this.#current + 1), {
      signal,
    });
    this.#q("[data-act=restart]")?.addEventListener("click", () => this.#user(0), { signal });
    this.#q("[data-act=play]")?.addEventListener("click", () => this.#togglePlay(), { signal });

    for (const [i, card] of this.#cards.entries()) {
      for (const link of [this.#steps[i], card.querySelector("h3 a")]) {
        link?.addEventListener(
          "click",
          (e) => {
            e.preventDefault();
            this.#mark(i);
            this.#user(i);
          },
          { signal },
        );
      }
      // Find-in-page can still reach the text of a folded step.
      card.querySelector(".card-more")?.addEventListener("beforematch", () => this.go(i), {
        signal,
      });
    }

    this.addEventListener(
      "keydown",
      (e) => {
        if (!(e.target instanceof Element) || !e.target.closest(".stage")) return;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") this.#user(this.#current + 1);
        else if (e.key === "ArrowLeft" || e.key === "ArrowUp") this.#user(this.#current - 1);
        else return;
        e.preventDefault();
      },
      { signal },
    );

    document.addEventListener(
      "click",
      (e) => {
        const a = (e.target as Element | null)?.closest?.("a[href^='#']");
        if (!a || this.contains(a)) return;
        const i = stepFromHash(a.getAttribute("href") ?? "", this.#id);
        if (i === undefined) return;
        e.preventDefault();
        this.#mark(i);
        this.#user(i);
        this.#reveal(this.#behavior());
      },
      { signal },
    );

    this.#resize = new ResizeObserver(() => {
      if (this.clientWidth === this.#width) return;
      this.#width = this.clientWidth;
      this.#reserve();
    });
    this.#resize.observe(this);
    document.fonts?.ready.then(() => this.#reserve());

    window.addEventListener("hashchange", () => this.#fromHash(), { signal });
    if (stepFromHash(location.hash, this.#id) === undefined) {
      this.#set(0, false);
    } else if (document.readyState === "complete") {
      this.#fromHash();
    } else {
      this.#set(clamp(stepFromHash(location.hash, this.#id) ?? 0, this.count), false);
      window.addEventListener("load", () => requestAnimationFrame(() => this.#fromHash()), {
        once: true,
        signal,
      });
    }
  }

  #fromHash(): void {
    const i = stepFromHash(location.hash, this.#id);
    if (i === undefined) return;
    this.go(i);
    this.#reveal("instant");
  }

  /** Bring the player to the top, unless that would push the current step off the bottom. */
  #reveal(behavior: ScrollBehavior): void {
    const card = this.#cards[this.#current];
    const below = card
      ? card.getBoundingClientRect().bottom - this.getBoundingClientRect().top + 32
      : 0;
    if (card && this.#wide.matches && below > window.innerHeight)
      card.scrollIntoView({ behavior, block: "end" });
    else this.scrollIntoView({ behavior, block: "start" });
  }

  #mark(i: number): void {
    history.replaceState(null, "", `#${this.#id}-${clamp(i, this.count) + 1}`);
  }

  /** Hold room for the longest step, so the page below stays put while stepping. */
  #reserve(): void {
    const list = this.#q(".cards");
    if (!list) return;
    list.style.minHeight = "";
    if (!this.#wide.matches || !this.isConnected) return;
    const more = this.#cards.map((c) => c.querySelector<HTMLElement>(".card-more"));
    const now = more[this.#current]?.offsetHeight ?? 0;
    const rest = list.offsetHeight - now;
    const heights = more.map((m, i) => {
      if (!m) return 0;
      this.#fold(m, false);
      const h = m.offsetHeight;
      this.#fold(m, i !== this.#current);
      return h;
    });
    list.style.minHeight = `${Math.ceil(rest + Math.max(...heights))}px`;
  }

  #fold(el: Element, folded: boolean): void {
    if (folded) el.setAttribute("hidden", "until-found");
    else el.removeAttribute("hidden");
  }

  disconnectedCallback(): void {
    this.#abort.abort();
    this.#resize?.disconnect();
    this.#stop();
  }

  #user(i: number): void {
    this.go(i);
    const live = this.#q(".stage-live");
    const title = this.#cards[this.#current]?.querySelector(".card-title")?.textContent ?? "";
    if (live) live.textContent = `${this.#current + 1} / ${this.count}: ${title}`;
  }

  go(i: number): void {
    this.#set(clamp(i, this.count), true);
    const card = this.#cards[this.#current];
    if (this.#wide.matches) card?.scrollIntoView({ behavior: this.#behavior(), block: "nearest" });
  }

  #q(sel: string): HTMLElement | null {
    return this.querySelector<HTMLElement>(sel);
  }

  #behavior(): ScrollBehavior {
    return window.matchMedia(MOTION).matches ? "smooth" : "auto";
  }

  #set(i: number, animate: boolean): void {
    if (i === this.#current) return;
    this.#current = i;
    this.#steps.forEach((g, j) => {
      g.classList.toggle("is-past", j < i);
      g.classList.toggle("is-current", j === i);
    });
    this.#rows.forEach((r, j) => {
      r.classList.toggle("is-current", j === i);
    });
    this.#cards.forEach((c, j) => {
      const more = c.querySelector(".card-more");
      if (more) this.#fold(more, j !== i);
      c.classList.toggle("is-current", j === i);
      if (j === i) c.setAttribute("aria-current", "step");
      else c.removeAttribute("aria-current");
    });

    const counter = this.#q(".stage-count");
    if (counter) counter.textContent = `${i + 1} / ${this.count}`;
    const caption = this.#q(".stage-caption");
    const title = this.#cards[i]?.querySelector(".card-title")?.textContent;
    if (caption && title) caption.textContent = title;

    const prev = this.#q("[data-act=prev]") as HTMLButtonElement | null;
    const next = this.#q("[data-act=next]") as HTMLButtonElement | null;
    if (prev) prev.disabled = i === 0;
    if (next) next.disabled = i === this.count - 1;
    this.dataset.step = String(i);

    if (animate) this.#fly(i);
    this.#keepInView(i);
  }

  #keepInView(i: number): void {
    const canvas = this.#q(".stage-canvas");
    const svg = canvas?.querySelector<SVGSVGElement>(".seq-svg");
    const heads = canvas?.querySelector<SVGSVGElement>(".seq-heads");
    const a = this.#arrows[i];
    if (!canvas || !svg || !a) return;
    const scale = svg.getBoundingClientRect().width / Number(svg.getAttribute("width"));
    const top = Number(svg.dataset.top ?? 0);
    const headPx = heads?.getBoundingClientRect().height ?? 0;
    const y = (a.y - top) * scale + headPx;
    const x = ((a.x1 + a.x2) / 2) * scale;
    canvas.scrollTo({
      top: Math.max(0, y - (canvas.clientHeight + headPx) / 2),
      left: Math.max(0, x - canvas.clientWidth / 2),
      behavior: this.#behavior(),
    });
  }

  #fly(i: number): void {
    const packet = this.querySelector<SVGCircleElement>(".packet");
    const a = this.#arrows[i];
    this.#anim?.cancel();
    if (!packet || !a || a.self || !window.matchMedia(MOTION).matches) {
      packet?.setAttribute("visibility", "hidden");
      return;
    }
    packet.setAttribute(
      "class",
      `packet ${a.kind === "lost" ? "packet--lost" : ""} ${whoClass(this.#steps[i])}`,
    );
    packet.setAttribute("visibility", "visible");
    this.#anim = packet.animate(
      [
        { transform: `translate(${a.x1}px, ${a.y}px)`, opacity: 1 },
        { transform: `translate(${a.x2}px, ${a.y}px)`, opacity: a.kind === "lost" ? 0 : 1 },
      ],
      { duration: 560, easing: "cubic-bezier(.3,0,.2,1)", fill: "forwards" },
    );
    this.#anim.onfinish = () => packet.setAttribute("visibility", "hidden");
  }

  #togglePlay(): void {
    if (this.#timer !== undefined) {
      this.#stop();
      return;
    }
    if (this.#current === this.count - 1) this.go(0);
    const btn = this.#q("[data-act=play]");
    btn?.setAttribute("aria-pressed", "true");
    this.#userStop = new AbortController();
    const stop = () => this.#stop();
    for (const type of ["wheel", "touchstart"] as const) {
      window.addEventListener(type, stop, { passive: true, signal: this.#userStop.signal });
    }
    this.#timer = window.setInterval(() => {
      if (this.#current >= this.count - 1) this.#stop();
      else this.go(this.#current + 1);
    }, PLAY_MS);
  }

  #stop(): void {
    this.#userStop?.abort();
    window.clearInterval(this.#timer);
    this.#timer = undefined;
    this.#q("[data-act=play]")?.setAttribute("aria-pressed", "false");
  }
}

if (!customElements.get("seq-player")) customElements.define("seq-player", SeqPlayer);
