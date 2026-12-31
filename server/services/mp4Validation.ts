import { spawn } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const MAX_PROBE_OUTPUT_BYTES = 1024 * 1024;
const MAX_DIAGNOSTIC_BYTES = 4 * 1024;

export type PlayableMp4Info = {
  codec: string;
  width: number;
  height: number;
  durationSeconds: number;
};

function remainingMs(deadlineAt: number): number {
  const remaining = deadlineAt - Date.now();
  if (remaining <= 0) throw new Error("MP4 validation exceeded the video-generation deadline");
  return remaining;
}

function runTool(command: string, args: string[], deadlineAt: number, captureOutput = false): Promise<string> {
  return new Promise((resolve, reject) => {
    const timeoutMs = remainingMs(deadlineAt);
    let stdout = "";
    let stderr = "";
    let timedOut = false;
    let outputTooLarge = false;
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, timeoutMs);

    child.stdout.on("data", chunk => {
      if (!captureOutput) return;
      const value = chunk.toString("utf8");
      if (Buffer.byteLength(stdout) + Buffer.byteLength(value) > MAX_PROBE_OUTPUT_BYTES) {
        outputTooLarge = true;
        child.kill("SIGKILL");
        return;
      }
      stdout += value;
    });
    child.stderr.on("data", chunk => {
      if (Buffer.byteLength(stderr) < MAX_DIAGNOSTIC_BYTES) {
        stderr += chunk.toString("utf8").slice(0, MAX_DIAGNOSTIC_BYTES - Buffer.byteLength(stderr));
      }
    });
    child.once("error", error => {
      clearTimeout(timer);
      reject(error);
    });
    child.once("close", code => {
      clearTimeout(timer);
      if (timedOut) {
        reject(new Error("MP4 validation exceeded the video-generation deadline"));
      } else if (outputTooLarge) {
        reject(new Error("MP4 probe output exceeded its size limit"));
      } else if (code !== 0) {
        reject(new Error(`MP4 validation failed${stderr ? `: ${stderr.trim()}` : ""}`));
      } else {
        resolve(stdout);
      }
    });
  });
}

/** Probe metadata, require a video stream, and decode its full frame sequence within the shared request deadline. */
export async function validatePlayableMp4(bytes: Buffer, deadlineAt: number): Promise<PlayableMp4Info> {
  if (!Buffer.isBuffer(bytes) || bytes.length < 32) throw new Error("Provider output is too small to be an MP4");
  remainingMs(deadlineAt);

  const directory = await mkdtemp(join(tmpdir(), "sidecar-video-"));
  const videoPath = join(directory, "provider-output.mp4");
  try {
    await writeFile(videoPath, bytes, { flag: "wx", signal: AbortSignal.timeout(remainingMs(deadlineAt)) });
    remainingMs(deadlineAt);
    const probeText = await runTool("ffprobe", [
      "-v", "error",
      "-select_streams", "v:0",
      "-show_entries", "stream=codec_type,codec_name,width,height,duration:format=duration,format_name",
      "-of", "json",
      videoPath,
    ], deadlineAt, true);

    let probe: {
      streams?: Array<{ codec_type?: string; codec_name?: string; width?: number; height?: number; duration?: string | number }>;
      format?: { duration?: string | number; format_name?: string };
    };
    try {
      probe = JSON.parse(probeText);
    } catch {
      throw new Error("FFprobe returned unreadable MP4 metadata");
    }

    const stream = probe.streams?.find(candidate => candidate.codec_type === "video");
    const width = Number(stream?.width);
    const height = Number(stream?.height);
    const durationSeconds = Number(stream?.duration ?? probe.format?.duration);
    const containerFormats = probe.format?.format_name?.split(",") ?? [];
    if (
      !containerFormats.includes("mp4") ||
      !stream?.codec_name ||
      !Number.isSafeInteger(width) || width < 1 || width > 16_384 ||
      !Number.isSafeInteger(height) || height < 1 || height > 16_384 ||
      !Number.isFinite(durationSeconds) || durationSeconds <= 0 || durationSeconds > 60
    ) {
      throw new Error("MP4 metadata does not describe a playable video stream");
    }

    await runTool("ffmpeg", [
      "-nostdin", "-v", "error", "-xerror",
      "-i", videoPath,
      "-map", "0:v:0",
      "-f", "null", "-",
    ], deadlineAt);

    return { codec: stream.codec_name, width, height, durationSeconds };
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}
