import type { ReactNode } from "react";
import { rutasPublicadas } from "../_docs/paginas";
import { ShellDocs } from "../_docs/shell-docs";

export default function DocsLayout({ children }: { children: ReactNode }) {
  return <ShellDocs publicadas={rutasPublicadas()}>{children}</ShellDocs>;
}
