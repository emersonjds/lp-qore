"use client";

import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { careersContent, jobAreas, jobOpenings, workModels } from "@/config/careers";
import {
  ALL_AREAS,
  ALL_MODELS,
  NO_FILTERS,
  areaLabel,
  filterOpenings,
  modelLabel,
  openingHref,
  readJobFilters,
  writeJobFilters,
  type JobFilters,
} from "@/lib/careers";
import { cn } from "@/lib/utils";

const { board } = careersContent;

interface ChipProps {
  label: string;
  isActive: boolean;
  onSelect: () => void;
}

const Chip = ({ label, isActive, onSelect }: ChipProps) => (
  <button
    type="button"
    aria-pressed={isActive}
    onClick={onSelect}
    className={cn(
      "inline-flex min-h-11 items-center rounded-full border px-4 text-label-md transition-colors",
      isActive
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border bg-card text-foreground hover:border-input hover:bg-accent"
    )}
  >
    {label}
  </button>
);

export const JobBoard = () => {
  const [filters, setFilters] = useState<JobFilters>(NO_FILTERS);

  useEffect(() => setFilters(readJobFilters(window.location.search)), []);

  const applyFilters = (next: JobFilters) => {
    setFilters(next);
    window.history.replaceState(null, "", `${window.location.pathname}${writeJobFilters(next)}`);
  };

  const visible = filterOpenings(jobOpenings, filters);
  const hasFilters = filters.area !== ALL_AREAS || filters.model !== ALL_MODELS;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div role="group" aria-label={board.areaLabel} className="flex flex-wrap gap-2">
          <Chip
            label={board.allAreas}
            isActive={filters.area === ALL_AREAS}
            onSelect={() => applyFilters({ ...filters, area: ALL_AREAS })}
          />
          {jobAreas.map((area) => (
            <Chip
              key={area.id}
              label={area.label}
              isActive={filters.area === area.id}
              onSelect={() => applyFilters({ ...filters, area: area.id })}
            />
          ))}
        </div>
        <div role="group" aria-label={board.modelLabel} className="flex flex-wrap gap-2">
          <Chip
            label={board.allModels}
            isActive={filters.model === ALL_MODELS}
            onSelect={() => applyFilters({ ...filters, model: ALL_MODELS })}
          />
          {workModels.map((model) => (
            <Chip
              key={model.id}
              label={model.label}
              isActive={filters.model === model.id}
              onSelect={() => applyFilters({ ...filters, model: model.id })}
            />
          ))}
        </div>
      </div>

      <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-label-md text-muted-foreground">
          {board.count(visible.length)}
        </p>
        {hasFilters ? (
          <button
            type="button"
            onClick={() => applyFilters(NO_FILTERS)}
            className="inline-flex min-h-11 items-center text-label-md font-medium text-primary underline underline-offset-4"
          >
            {board.clear}
          </button>
        ) : null}
      </div>

      {visible.length === 0 ? (
        <p className="rounded-xl border border-dashed border-input bg-card p-8 text-center text-body-md text-muted-foreground">
          {board.empty}
        </p>
      ) : null}
      <ul aria-label={board.listLabel} className="grid gap-4 md:grid-cols-2">
        {visible.map((opening) => (
          <li key={opening.slug}>
            <a
              href={openingHref(opening.slug)}
              className="group flex h-full flex-col rounded-xl border border-border/60 bg-card p-5 shadow-sm transition-colors hover:border-primary md:p-6"
            >
              <span className="text-eyebrow text-primary uppercase">{areaLabel(opening.area)}</span>
              <h3 className="mt-2 text-title-md text-foreground">{opening.title}</h3>
              <span className="mt-3 flex flex-wrap gap-2 text-caption text-foreground">
                {[opening.level, modelLabel(opening.model), opening.contract].map((fact) => (
                  <span key={fact} className="rounded-full bg-surface-low px-2.5 py-1">
                    {fact}
                  </span>
                ))}
              </span>
              <span className="mt-3 text-body-md text-muted-foreground">{opening.summary}</span>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-label-md font-medium text-primary">
                {board.viewOpening}
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform group-hover:translate-x-0.5"
                />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
};
