import React, { useEffect, useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";
import { toast } from "sonner@2.0.3";
import type { PillTime } from "../App";

interface SlotEditorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  slotIndex: number | null;
  initialList: PillTime[];
  onSave: (slotIndex: number, items: PillTime[]) => void;
  onClose: () => void;
}

export function SlotEditorDialog({
  open,
  onOpenChange,
  slotIndex,
  initialList,
  onSave,
  onClose,
}: SlotEditorDialogProps) {
  const [items, setItems] = useState<PillTime[]>(initialList || []);
  const [defaultCount, setDefaultCount] = useState(1);

  useEffect(() => {
    setItems(initialList || []);
  }, [initialList]);

  function addTime() {
    const timeInput = prompt("Enter time in 24h format (HH:MM) — e.g. 08:00");
    if (!timeInput) return;

    const trimmedTime = timeInput.trim();
    if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(trimmedTime)) {
      toast.error("Invalid time format. Use HH:MM format (e.g., 08:00)");
      return;
    }

    // Check if time already exists
    if (items.some(item => item.time === trimmedTime)) {
      toast.error("This time already exists for this slot");
      return;
    }

    const count = parseInt(defaultCount.toString(), 10) || 1;
    setItems((prev) => [
      ...prev,
      { time: trimmedTime, count },
    ]);
    
    toast.success(`Added ${trimmedTime} with ${count} pill(s)`);
  }

  function removeAt(index: number) {
    const newItems = items.slice();
    newItems.splice(index, 1);
    setItems(newItems);
  }

  function updateCount(index: number) {
    const currentCount = items[index].count;
    const newCountStr = prompt(
      "Enter new pill count",
      String(currentCount)
    );
    if (!newCountStr) return;

    const newCount = parseInt(newCountStr, 10);
    if (!newCount || newCount < 1) {
      toast.error("Please enter a valid number (1 or greater)");
      return;
    }

    const newItems = items.slice();
    newItems[index].count = newCount;
    setItems(newItems);
    
    toast.success(`Updated pill count to ${newCount}`);
  }

  function handleSave() {
    if (slotIndex !== null) {
      // Sort items by time before saving
      const sortedItems = [...items].sort((a, b) => a.time.localeCompare(b.time));
      onSave(slotIndex, sortedItems);
      onClose();
      toast.success(`Slot ${slotIndex + 1} schedule saved successfully!`);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            Edit Slot {slotIndex !== null ? slotIndex + 1 : ""}
          </DialogTitle>
          <DialogDescription>
            Configure the medication times and pill counts for this slot.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="space-y-2 flex-1">
              <Label htmlFor="default-count">Default pills for new times:</Label>
              <Input
                id="default-count"
                type="number"
                min="1"
                max="10"
                value={defaultCount}
                onChange={(e) => setDefaultCount(parseInt(e.target.value, 10) || 1)}
                className="w-24"
              />
            </div>
            <Button onClick={addTime} className="mt-6 bg-blue-600 hover:bg-blue-700">
              Add time
            </Button>
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">
                Scheduled times ({items.length})
              </span>
              {items.length > 0 && (
                <span className="text-xs text-muted-foreground">
                  Total: {items.reduce((sum, item) => sum + item.count, 0)} pills/day
                </span>
              )}
            </div>
            
            <ScrollArea className="max-h-64">
              {items.length === 0 ? (
                <div className="text-muted-foreground text-center py-8 bg-gray-50 rounded border-2 border-dashed">
                  <div className="text-gray-400 mb-2">No times scheduled yet</div>
                  <div className="text-sm">Click "Add time" to get started</div>
                </div>
              ) : (
                <div className="space-y-2">
                  {items
                    .sort((a, b) => a.time.localeCompare(b.time))
                    .map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <div>
                            <div className="font-semibold text-blue-900">
                              {item.time}
                            </div>
                            <div className="text-sm text-blue-700">
                              {item.count} pill{item.count !== 1 ? 's' : ''}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateCount(items.findIndex(i => i.time === item.time && i.count === item.count))}
                            className="text-xs"
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => removeAt(items.findIndex(i => i.time === item.time && i.count === item.count))}
                            className="text-xs"
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </ScrollArea>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}