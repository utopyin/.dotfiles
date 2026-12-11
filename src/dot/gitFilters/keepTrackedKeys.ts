import {
  applyEdits,
  findNodeAtLocation,
  getNodeValue,
  modify,
  parseTree,
} from "jsonc-parser";
import type { Node, ParseOptions } from "jsonc-parser";

const parseOptions: ParseOptions = {
  allowTrailingComma: true,
  disallowComments: false,
};

const parseRoot = (text: string): Node | undefined =>
  parseTree(text, [], parseOptions);

// Git clean filter logic: top-level keys listed here keep their tracked
// (index) value, so apps rewriting them locally never show up as changes.
export const keepTrackedKeys = (
  working: string,
  tracked: string | undefined,
  keys: readonly string[]
): string => {
  if (tracked === undefined) {
    return working;
  }
  const trackedRoot = parseRoot(tracked);
  if (trackedRoot === undefined) {
    return working;
  }

  let result = working;
  for (const key of keys) {
    const workingRoot = parseRoot(result);
    if (workingRoot === undefined) {
      return working;
    }
    const trackedNode = findNodeAtLocation(trackedRoot, [key]);
    const workingNode = findNodeAtLocation(workingRoot, [key]);
    if (trackedNode === undefined && workingNode === undefined) {
      continue;
    }
    if (trackedNode !== undefined && workingNode !== undefined) {
      result = applyEdits(result, [
        {
          content: tracked.slice(
            trackedNode.offset,
            trackedNode.offset + trackedNode.length
          ),
          length: workingNode.length,
          offset: workingNode.offset,
        },
      ]);
      continue;
    }
    result = applyEdits(
      result,
      modify(
        result,
        [key],
        trackedNode === undefined ? undefined : getNodeValue(trackedNode),
        { formattingOptions: { insertSpaces: true, tabSize: 2 } }
      )
    );
  }
  return result;
};
