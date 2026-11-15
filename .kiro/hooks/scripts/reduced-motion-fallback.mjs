import {
  allow,
  block,
  extractAddedContent,
  extractTargetPath,
  readPayload,
  stripTargetHeader,
} from "./lib.mjs";

const HOOK = "reduced-motion-fallback";

const payload = readPayload();
const targetPath = extractTargetPath(payload.tool_input);

// Scope: theater or app CSS/JS/HTML files under mocks/theater/ or src/
if (!/(?:^|\/)(?:mocks\/theater|src)\/[^/]+(?:\/[^/]+)*\.(?:css|js|mjs|html)$/.test(targetPath)) {
  allow();
}

const content = stripTargetHeader(extractAddedContent(payload.tool_input));

// 1. Disallow enabling shock or vibration when reducedMotion is active
if (/reducedMotion\s*&&\s*(?:shock|vibrate|triggerShock)/i.test(content)) {
  block(HOOK, `${targetPath} triggers shock or vibration when reducedMotion is active`);
}

// 2. Disallow unguarded navigator.vibrate calls in JS/MJS
if (/\.(?:js|mjs)$/.test(targetPath) && /navigator\.vibrate\s*\(/.test(content)) {
  if (!/reducedMotion|prefers-reduced-motion/.test(content)) {
    block(HOOK, `${targetPath} calls navigator.vibrate() without checking reducedMotion`);
  }
}

// 3. Disallow CSS @media (prefers-reduced-motion: reduce) blocks that keep non-zero animation or creep
if (/\.css$/.test(targetPath)) {
  const rmBlocks = [
    ...content.matchAll(/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)\s*\{([\s\S]*?\})\s*\}/g),
  ];
  for (const match of rmBlocks) {
    const blockBody = match[1];
    if (/--creep\s*:\s*(?!0(?:\b|;|px|%))[1-9]/.test(blockBody)) {
      block(HOOK, `${targetPath} sets non-zero --creep inside @media (prefers-reduced-motion: reduce)`);
    }
    if (/animation-duration\s*:\s*[1-9]\d*(?:ms|s)/i.test(blockBody)) {
      block(HOOK, `${targetPath} sets non-zero animation-duration inside @media (prefers-reduced-motion: reduce)`);
    }
  }

  // Full theater/stage stylesheet write must include a prefers-reduced-motion rule
  if (/:root\s*\{[\s\S]*?--soot\s*:/.test(content) && !/prefers-reduced-motion\s*:\s*reduce/.test(content)) {
    block(HOOK, `${targetPath} defines theater tokens (--soot) without a @media (prefers-reduced-motion: reduce) fallback`);
  }
}

// 4. Full stage/shadow/theater controller write that animates --creep or requestAnimationFrame must guard on reducedMotion
if (/\.(?:js|mjs)$/.test(targetPath) && (/requestAnimationFrame\s*\(/.test(content) || /setProperty\(\s*["']--creep["']/.test(content))) {
  if (!/reducedMotion|prefers-reduced-motion/.test(content)) {
    block(HOOK, `${targetPath} drives --creep or requestAnimationFrame without checking reducedMotion`);
  }
}

allow();
