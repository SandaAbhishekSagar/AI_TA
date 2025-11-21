"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Plus, Trash2 } from "lucide-react";
import type { RubricCriterion } from "@/lib/grading";

interface RubricBuilderProps {
  rubric: RubricCriterion[];
  onChange: (rubric: RubricCriterion[]) => void;
}

export function RubricBuilder({ rubric, onChange }: RubricBuilderProps) {
  const addCriterion = () => {
    onChange([
      ...rubric,
      { name: "", description: "", maxScore: 10 },
    ]);
  };

  const removeCriterion = (index: number) => {
    onChange(rubric.filter((_, i) => i !== index));
  };

  const updateCriterion = (index: number, field: keyof RubricCriterion, value: string | number) => {
    const updated = [...rubric];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

  return (
    <div className="space-y-3 border rounded-lg p-4">
      {rubric.map((criterion, index) => (
        <div key={index} className="space-y-2 border-b pb-3 last:border-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 space-y-2">
              <div className="space-y-1">
                <Label>Criterion Name</Label>
                <Input
                  placeholder="e.g., Content Quality"
                  value={criterion.name}
                  onChange={(e) => updateCriterion(index, "name", e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label>Description</Label>
                <Textarea
                  placeholder="What should be evaluated?"
                  value={criterion.description}
                  onChange={(e) => updateCriterion(index, "description", e.target.value)}
                  rows={2}
                />
              </div>
              <div className="space-y-1">
                <Label>Max Score</Label>
                <Input
                  type="number"
                  min="0"
                  value={criterion.maxScore}
                  onChange={(e) => updateCriterion(index, "maxScore", parseInt(e.target.value) || 0)}
                />
              </div>
            </div>
            {rubric.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeCriterion(index)}
                className="mt-8"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      ))}
      <Button type="button" variant="outline" onClick={addCriterion} className="w-full">
        <Plus className="mr-2 h-4 w-4" />
        Add Criterion
      </Button>
      <p className="text-xs text-muted-foreground">
        Total Points: {rubric.reduce((sum, c) => sum + c.maxScore, 0)}
      </p>
    </div>
  );
}
