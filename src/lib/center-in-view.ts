// Ref callback for a success message: it replaces a much taller form, so without this
// the page would jump and leave the message above the visible area.
export function centerInView(node: HTMLElement | null): void {
  node?.scrollIntoView({ block: "center" });
}
