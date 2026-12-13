#!/usr/bin/env node
/**
 * PROPRIETARY AND CONFIDENTIAL
 *
 * This file is part of MusicStream (Streama) - a proprietary music streaming
 * platform. Copyright © 2026 Zachary Lafontaine. All rights reserved.
 *
 * License and usage terms:
 * - This source may be used only as part of an authorized Streama build,
 *   deployment, or internal validation workflow.
 * - No copying, redistribution, sublicensing, resale, or derivative use is
 *   permitted without prior written permission from Zachary Lafontaine.
 * - This utility validates assignment syntax only; it never prints secret
 *   values, stores credentials, or submits provider changes.
 * - The optional VITE_FRONTEND_FORGE_API_KEY must be omitted when unavailable;
 *   an empty assignment is never treated as a valid fallback.
 *
 * Licensing inquiries: zlafont95@gmail.com
 */

import { pathToFileURL } from "node:url";

const KEY_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;
const MAX_PORT = 65535;
const FORGE_KEY = "VITE_FRONTEND_FORGE_API_KEY";

/**
 * Parse explicit KEY=value arguments. A leading standalone `--` is accepted so
 * direct Node and pnpm script invocation have the same behavior.
 */
export function parseAssignments(rawArguments) {
  const args = [...rawArguments];
  if (args[0] === "--") args.shift();

  const assignments = new Map();
  const errors = [];
  if (args.length === 0) errors.push("supply at least one KEY=value assignment");
  for (const [index, argument] of args.entries()) {
    if (typeof argument !== "string" || argument === "--") {
      errors.push(`argument ${index + 1} must be a KEY=value assignment`);
      continue;
    }

    const separator = argument.indexOf("=");
    const key = separator === -1 ? "" : argument.slice(0, separator);
    const value = separator === -1 ? "" : argument.slice(separator + 1);
    if (separator <= 0 || !KEY_PATTERN.test(key) || /[\u0000\r\n]/.test(value)) {
      errors.push(`argument ${index + 1} must be a KEY=value assignment`);
      continue;
    }
    if (assignments.has(key)) {
      errors.push(`duplicate assignment for ${key}`);
      continue;
    }
    assignments.set(key, value);
  }
  return { assignments, errors };
}

export function validateAssignments(assignments) {
  const errors = [];
  const port = assignments.get("PORT");
  if (port !== undefined && (!/^[0-9]+$/.test(port) || Number(port) < 1 || Number(port) > MAX_PORT)) {
    errors.push("PORT must be an integer from 1 through 65535");
  }

  for (const [key, value] of assignments) {
    if (value === "" || (key === FORGE_KEY && value.trim() === "")) {
      errors.push(`${key} must be omitted or non-empty`);
    }
  }
  return errors;
}

export function validateArguments(rawArguments) {
  const { assignments, errors } = parseAssignments(rawArguments);
  return { assignments, errors: [...errors, ...validateAssignments(assignments)] };
}

export function main(rawArguments = process.argv.slice(2)) {
  const { assignments, errors } = validateArguments(rawArguments);
  if (errors.length > 0) {
    for (const error of errors) console.error(`Deployment environment validation failed: ${error}.`);
    console.error("No environment values were displayed.");
    return 1;
  }

  console.log(`Validated ${assignments.size} deployment variable assignment(s); values were not displayed.`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main();
}
