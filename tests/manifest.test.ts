import { describe, expect, it } from "vitest";
import { parsePluginManifest } from "@denote/plugin-sdk";
import manifest from "../plugin.json";

describe("Publish", () => {
  it("declares a valid manifest", () => {
    expect(parsePluginManifest(manifest).id).toBe("denote.publish");
  });
});
