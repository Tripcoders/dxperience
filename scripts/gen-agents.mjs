/**
 * Generates the DXPERIENCE agent family — five glossy 3D agent characters
 * (matching the jacks render's material language: polished vinyl, studio
 * light) plus the hero pile image where they stack on each other.
 *
 * Sprites are generated on flat pure-magenta backgrounds for chroma keying.
 */
import ZAI from "z-ai-web-dev-sdk";
import fs from "fs";
import path from "path";

const OUT = path.resolve("upload/agents-raw");
fs.mkdirSync(OUT, { recursive: true });

const STYLE =
  "glossy 3D render, small friendly AI agent robot character, polished vinyl toy finish, " +
  "soft studio lighting with subtle rim light, rounded smooth shapes, centered composition, " +
  "floating pose, isolated on a flat solid pure magenta background (#FF00FF), uniform flat background, " +
  "no shadow on background, no text, no watermark, high quality, octane render";

const JOBS = [
  {
    file: "hero-pile.png",
    size: "1344x768",
    prompt:
      "Cinematic 3D render of five small friendly AI agent robots piled and stacked on top of each other in a playful huddle: a glossy royal blue orb robot with one big white lens eye, a glossy pearl white rounded-cube robot with a soft blue face screen, a sturdy glossy obsidian black robot with a glowing cyan visor, a small glossy cyan egg-shaped robot with a big dark lens eye, and a soft glossy purple drop-shaped robot with a calm white eye. Glossy vinyl toy finish, soft studio lighting, deep near-black background (#0b0b12) with a faint royal blue ambient glow behind the pile, shallow depth of field, subtle reflections, high quality, octane render, wide composition with the pile slightly left of center",
  },
  {
    file: "atlas.png",
    size: "1024x1024",
    prompt:
      `Spherical orb robot in glossy royal blue (#1a2ffb) with a single large glowing white circular lens eye in the middle of its face, a thin white ring antenna floating above its head, and a subtle darker blue equator seam. ${STYLE}`,
  },
  {
    file: "pixel.png",
    size: "1024x1024",
    prompt:
      `Rounded cube robot in glossy pearl white with a soft rounded dark-blue face screen showing two friendly glowing eyes, one thin royal blue accent stripe on its side, and tiny rounded white ears. ${STYLE}`,
  },
  {
    file: "forge.png",
    size: "1024x1024",
    prompt:
      `Sturdy rounded robot in glossy obsidian black with a wide glowing cyan (#3bc4e8) visor eye, a small glowing cyan chest core dot, and short rounded black arms tucked at its sides. ${STYLE}`,
  },
  {
    file: "probe.png",
    size: "1024x1024",
    prompt:
      `Small egg-shaped robot in glossy cyan (#3bc4e8) with a single big dark glossy lens eye taking up most of its face, two thin dark antennae with tiny round tips, and a lighter cyan belly panel. ${STYLE}`,
  },
  {
    file: "echo.png",
    size: "1024x1024",
    prompt:
      `Soft rounded drop-shaped robot in glossy purple (#8832f7) with one calm glowing white oval eye, a subtle lighter purple belly, and a small rounded top fin. ${STYLE}`,
  },
];

async function main() {
  const zai = await ZAI.create();
  for (const job of JOBS) {
    const outPath = path.join(OUT, job.file);
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 40000) {
      console.log(`skip (exists): ${job.file}`);
      continue;
    }
    let ok = false;
    for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
      try {
        const res = await zai.images.generations.create({
          prompt: job.prompt,
          size: job.size,
        });
        const b64 = res?.data?.[0]?.base64;
        if (!b64) throw new Error("empty response");
        fs.writeFileSync(outPath, Buffer.from(b64, "base64"));
        console.log(`done: ${job.file} (${(b64.length / 1024).toFixed(0)}KB b64)`);
        ok = true;
      } catch (e) {
        console.error(`fail ${job.file} attempt ${attempt}: ${e.message}`);
        await new Promise((r) => setTimeout(r, 1200 * attempt));
      }
    }
  }
  console.log("ALL DONE");
}
main();
