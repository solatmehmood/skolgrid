import React from "react";
import { ChevronDown } from "lucide-react";

export interface FaqItem {
  q: string;
  a: string;
}

export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="sg-faq">
      {items.map((item) => (
        <details key={item.q}>
          <summary>
            {item.q}
            <ChevronDown size={18} />
          </summary>
          <div className="sg-faq-a">{item.a}</div>
        </details>
      ))}
    </div>
  );
}
