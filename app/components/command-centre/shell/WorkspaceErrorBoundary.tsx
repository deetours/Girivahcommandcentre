"use client";

import React from "react";
import {
  resetCommandCentreDemo,
  setHqSection,
} from "@/app/lib/command-centre/repository";

interface State {
  hasError: boolean;
  message: string;
}

export class WorkspaceErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || "Unexpected rendering error in workspace.",
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="rounded-[10px] border border-oxidised/30 bg-oxidised-soft p-6 text-basalt space-y-3"
        >
          <p className="font-mono text-xs uppercase tracking-wider text-oxidised">
            Workspace Recovery
          </p>
          <h2 className="text-base font-semibold">
            This view encountered a rendering error
          </h2>
          <p className="text-sm text-muted">{this.state.message}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: "" });
                setHqSection("overview");
              }}
              className="rounded-[8px] bg-basalt px-4 py-2 text-xs font-medium text-surface cursor-pointer"
            >
              Return to Network overview
            </button>
            <button
              type="button"
              onClick={() => {
                resetCommandCentreDemo();
                this.setState({ hasError: false, message: "" });
              }}
              className="rounded-[8px] border border-line bg-surface px-4 py-2 text-xs font-medium text-basalt cursor-pointer"
            >
              Reset demo data
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
