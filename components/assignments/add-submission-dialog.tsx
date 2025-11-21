"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus } from "lucide-react";

export function AddSubmissionDialog({ assignmentId }: { assignmentId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    studentIdentifier: "",
    content: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignmentId,
          studentIdentifier: formData.studentIdentifier,
          content: formData.content,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add submission");
      }

      setOpen(false);
      setFormData({ studentIdentifier: "", content: "" });
      router.refresh();
    } catch (error) {
      console.error("Error adding submission:", error);
      alert("Failed to add submission. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Submission
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Add Student Submission</DialogTitle>
            <DialogDescription>
              Add a student submission manually. TODO: Bulk upload and file parsing (PDF/DOCX) coming soon.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="studentIdentifier">Student Identifier *</Label>
              <Input
                id="studentIdentifier"
                placeholder="Student name, email, or ID"
                value={formData.studentIdentifier}
                onChange={(e) => setFormData({ ...formData, studentIdentifier: e.target.value })}
                required
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">Submission Content *</Label>
              <Textarea
                id="content"
                placeholder="Paste the student's submission text here..."
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                required
                disabled={isLoading}
                rows={10}
              />
              <p className="text-xs text-muted-foreground">
                TODO: File upload support (PDF/DOCX parsing) will be added in a future update
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Adding..." : "Add Submission"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
