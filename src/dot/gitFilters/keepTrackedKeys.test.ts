import { describe, expect, it } from "vitest";

import { keepTrackedKeys } from "./keepTrackedKeys.ts";

const tracked = `{
  // comment
  "theme": "One Dark",
  "ssh_connections": [
    { "host": "a", "projects": [{ "paths": ["/x"] }] },
  ],
}
`;

describe(keepTrackedKeys, () => {
  it("restores the tracked value and keeps other local edits", () => {
    const working = `{
  // comment
  "theme": "Ayu",
  "ssh_connections": [
    { "host": "a", "projects": [{ "paths": ["/x"] }, { "paths": ["/y"] }] },
  ],
}
`;
    expect(keepTrackedKeys(working, tracked, ["ssh_connections"])).toBe(
      tracked.replace("One Dark", "Ayu")
    );
  });

  it("returns the input unchanged when it already matches", () => {
    expect(keepTrackedKeys(tracked, tracked, ["ssh_connections"])).toBe(
      tracked
    );
  });

  it("drops a key that is not tracked", () => {
    const working = `{
  "theme": "Ayu",
  "ssh_connections": []
}
`;
    expect(
      keepTrackedKeys(working, `{\n  "theme": "Ayu"\n}\n`, ["ssh_connections"])
    ).toBe(`{\n  "theme": "Ayu"\n}\n`);
  });

  it("passes content through when nothing is tracked yet", () => {
    expect(keepTrackedKeys(tracked, undefined, ["ssh_connections"])).toBe(
      tracked
    );
  });
});
