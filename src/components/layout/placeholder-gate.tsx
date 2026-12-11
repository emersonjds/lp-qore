import type { ReactNode } from "react";
import { placeholderCopy, resolveBlock } from "@/config/placeholders";
import type { PlaceholderBlock } from "@/types";

interface PlaceholderGateProps<T> {
  block: PlaceholderBlock<T>;
  children: (items: readonly T[]) => ReactNode;
}

export const PlaceholderGate = <T,>({ block, children }: PlaceholderGateProps<T>) => {
  const items = resolveBlock(block);
  if (!items) return null;
  if (!block.placeholder) return children(items);
  return (
    <div data-placeholder="true" className="placeholder-frame">
      <p className="placeholder-bar">{placeholderCopy.bar}</p>
      {children(items)}
    </div>
  );
};
