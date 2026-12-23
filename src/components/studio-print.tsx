import { useId } from "react";
import styles from "./studio-print.module.css";

export type StudioStation = "series" | "oneshot" | "art" | "work";

// A common woodcut underneath four different overprints. Each impression has its
// own local IDs so a second copy in the writing room can share the same plate.
export function StudioPrint({ station, folded = false }: { station: StudioStation; folded?: boolean }) {
  const id = useId();
  const ink = (name: string) => `url(#${id}-${name})`;
  return (
    <div className={styles.impression} data-station={station} data-folded={folded} aria-hidden="true">
      <svg viewBox="0 0 660 720" fill="none" className={styles.print}>
        <defs>
          <linearGradient id={`${id}-sky`} x2=".1" y2="1">
            <stop stopColor="var(--night)" />
            <stop offset=".45" stopColor="var(--dusk)" />
            <stop offset=".8" stopColor="var(--light)" />
          </linearGradient>
          <linearGradient id={`${id}-sun`} x2="0" y2="1">
            <stop stopColor="#fffde5" />
            <stop offset=".85" stopColor="var(--sun)" />
          </linearGradient>
          <linearGradient id={`${id}-slope`} x2=".9" y2=".7">
            <stop stopColor="var(--dusk)" />
            <stop offset=".95" stopColor="var(--night)" />
          </linearGradient>
          <pattern id={`${id}-dots`} width="4.2" height="4.2" patternUnits="userSpaceOnUse" patternTransform="rotate(-20)">
            <circle cx="1" cy="1" r=".84" fill="#04061d" />
          </pattern>
          <pattern id={`${id}-lines`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
            <path d="M2 0v5" stroke="var(--light)" strokeWidth="1.3" />
          </pattern>
          <clipPath id={`${id}-edge`}><path d="M85 64H575V591L513 653H85Z" /></clipPath>
          <path id={`${id}-fir`} d="M0 0l-2-20-9 3 6-9-7 2 8-12-5 1 7-11-4 2 6-18 5 18-3-1 7 10-4-1 6 11-5-2 6 10-11-3L1 0Z" />
          <path id={`${id}-fold`} d="M85 64H575V591L513 653H85Z" />
          <path id={`${id}-cliff`} d="M58 342L115 374 146 394 170 396 208 431 253 448 273 467 298 479 364 525 425 540 569 617 600 688H58Z" />
          <path id={`${id}-star`} d="M0-13Q1-1 10 0 1 1 0 13-1 1-10 0-1-1 0-13Z" />
        </defs>
        <g className={styles.sheet}>
          <use href={`#${id}-fold`} fill="var(--dusk)" />
          <use href={`#${id}-fold`} fill={ink("lines")} opacity=".6" />
        </g>
        <g className={styles.sheet}>
          <use href={`#${id}-fold`} fill="var(--light)" stroke="#131124" />
          <use href={`#${id}-fold`} fill={ink("dots")} opacity=".75" />
        </g>
        <g className={styles.sheet}>
          <use href={`#${id}-fold`} fill="var(--night)" stroke="var(--light)" />
          <use href={`#${id}-fold`} fill={ink("lines")} opacity=".8" />
        </g>
        <g className={styles.front}>
          <g clipPath={ink("edge")}>
            <path d="M80 60H580V660H80Z" fill={ink("sky")} />
            <g stroke="#fffbda" opacity=".62">
              {[158,166,180,201,229,265,310].map((r) => <circle key={r} cx="367" cy="283" r={r} />)}
            </g>
            <g className={styles.beacon}>
              <circle cx="367" cy="283" r="138" fill={ink("sun")} />
              <circle cx="367" cy="283" r="132" stroke="#fffcdf" />
            </g>
            <g fill="#fffde7">
              {[ [148,205], [462,115], [519,281], [210,320], [317,109] ].map(([x,y]) => <use key={x} href={`#${id}-star`} x={x} y={y} />)}
              {Array.from({ length: 50 }, (_, i) => <circle key={i} cx={92 + (i * 37) % 480} cy={69 + (i * 71) % 319} r={i % 3 + .75} />)}
            </g>
            <path d="M77 314l64-13 128 4-88 6 16 3Z M395 323l87-8 115 4-100 5Z M229 348l83-6 92 4-144 4Z" fill="var(--light)" />
            <g className={styles.flare}>
              <path d="M610 0 218 326l62-44L575 84Z" fill="#ffffe0" />
              <path d="M608 9 190 365M588 57 273 332M559 8 172 335" stroke="var(--light)" strokeWidth="2" />
              <use href={`#${id}-star`} transform="translate(218 326) scale(2.5)" fill="#fffce5" />
            </g>
            <path d="M38 314 119 331 210 391 252 375 331 424 408 370 445 382 529 340 593 316V675H38Z" fill="var(--dusk)" />
            <path d="M54 383 129 330 294 442 333 425 413 367 454 381 327 464 174 500Z" fill={ink("lines")} />
            <path d="M92 391 125 345 188 430 246 420 345 473 412 439 469 381 501 371 540 321 597 304V685H92Z" fill={ink("slope")} />
            <path d="M605 334 536 358 507 396 460 418 401 473 299 501 214 567 115 582V684H605Z" fill="var(--night)" />
            <path d="M606 353 557 368 529 393 485 420 413 480 365 493 274 546 166 583 70 656V690H606Z" fill={ink("lines")} opacity=".64" />
            <use href={`#${id}-cliff`} fill="var(--night)" />
            <use href={`#${id}-cliff`} fill={ink("dots")} />
            <path d="M585 419 544 432 509 465 482 470 434 499 412 505 380 539 325 565 254 574 170 640 73 650V705H595Z" fill="#090d20" />
            <path d="M72 485 229 560 275 606 370 633 473 663 57 666Z" fill={ink("lines")} opacity=".7" />
            <path d="M355 516Q450 511 382 540T347 564Q469 543 462 577T350 660H233Q275 635 351 608T336 588Q234 583 360 538T355 516Z" fill={ink("sun")} />
            <g fill="#070a21">
              {Array.from({length: 14}, (_, i) => <use key={i} href={`#${id}-fir`} transform={`translate(${88 + 12 * i} ${390 + i * 7}) scale(${1.3 - .07 * i + i % 4 * .13})`} />)}
              {Array.from({length: 12}, (_, i) => <use key={i} href={`#${id}-fir`} transform={`translate(${579 - 8 * i} ${437 + i * 4}) scale(${1.6 - .07 * i + i % 3 * .2})`} />)}
              <use href={`#${id}-fir`} transform="translate(95 669) scale(4.2)" />
              <use href={`#${id}-fir`} transform="translate(134 666) scale(2.6)" />
              <use href={`#${id}-fir`} transform="translate(177 670) scale(1.9)" />
            </g>
            <g className={styles.paint} fill="none" strokeLinecap="round">
              <path d="M75 575C24 324 541 571 599 182" stroke="#f84638" strokeWidth="80" />
              <path d="M64 600C30 346 511 630 604 240" stroke="#ffe275" strokeWidth="44" />
              <path d="M75 560C58 306 520 590 589 198" stroke="#341871" strokeWidth="9" />
              <path d="M71 508C127 323 480 575 570 193M98 477C211 348 499 559 581 190M179 469C310 451 497 530 570 338" stroke="#ffeae0" strokeWidth="3" />
            </g>
            <path d="M80 60H580V660H80Z" fill={ink("dots")} opacity=".48" />
            <path d="M512 653V590H576Z" fill="#fffae2" />
            <path d="M450 653 512 590V653Z" fill="#061035" opacity=".5" />
          </g>
        </g>
      </svg>
    </div>
  );
}
