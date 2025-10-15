import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import type { Schedule } from "../App";

interface ScheduleStatsProps {
  slots: Schedule;
  numSlots: number;
}

export function ScheduleStats({ slots, numSlots }: ScheduleStatsProps) {
  const stats = React.useMemo(() => {
    let totalTimes = 0;
    let totalPills = 0;
    let activeSlotsCount = 0;
    let earliestTime = "23:59";
    let latestTime = "00:00";
    
    for (let i = 0; i < numSlots; i++) {
      const slotData = slots[i] || [];
      if (slotData.length > 0) {
        activeSlotsCount++;
        totalTimes += slotData.length;
        
        slotData.forEach(item => {
          totalPills += item.count;
          if (item.time < earliestTime) earliestTime = item.time;
          if (item.time > latestTime) latestTime = item.time;
        });
      }
    }
    
    return {
      totalTimes,
      totalPills,
      activeSlotsCount,
      emptySlotsCount: numSlots - activeSlotsCount,
      earliestTime: totalTimes > 0 ? earliestTime : null,
      latestTime: totalTimes > 0 ? latestTime : null,
    };
  }, [slots, numSlots]);

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="text-lg">Schedule Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.activeSlotsCount}</div>
            <div className="text-sm text-muted-foreground">Active Slots</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{stats.totalTimes}</div>
            <div className="text-sm text-muted-foreground">Daily Times</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{stats.totalPills}</div>
            <div className="text-sm text-muted-foreground">Total Pills/Day</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{stats.emptySlotsCount}</div>
            <div className="text-sm text-muted-foreground">Empty Slots</div>
          </div>
        </div>
        
        {stats.earliestTime && stats.latestTime && (
          <div className="mt-4 pt-4 border-t">
            <div className="flex justify-between items-center">
              <div className="text-sm">
                <Badge variant="outline" className="text-green-700 border-green-300">
                  First dose: {stats.earliestTime}
                </Badge>
              </div>
              <div className="text-sm">
                <Badge variant="outline" className="text-blue-700 border-blue-300">
                  Last dose: {stats.latestTime}
                </Badge>
              </div>
            </div>
          </div>
        )}
        
        {stats.totalTimes === 0 && (
          <div className="mt-4 text-center text-muted-foreground">
            <p className="text-sm">No medication times scheduled yet.</p>
            <p className="text-xs">Click on any slot above to get started.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}