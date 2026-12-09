"use client";

import React from "react";
import { Download, FileText } from "lucide-react";
import { Button } from "./Button";

export interface ExportButtonsProps {
  onCSV?: () => void;
  onPDF?: () => void;
}

export function ExportButtons({ onCSV, onPDF }: ExportButtonsProps) {
  return (
    <div className="inline-flex items-center gap-2">
      {onCSV ? (
        <Button size="sm" variant="secondary" onClick={onCSV}>
          <Download className="h-3.5 w-3.5" />
          CSV
        </Button>
      ) : null}
      {onPDF ? (
        <Button size="sm" variant="secondary" onClick={onPDF}>
          <FileText className="h-3.5 w-3.5" />
          PDF
        </Button>
      ) : null}
    </div>
  );
}
