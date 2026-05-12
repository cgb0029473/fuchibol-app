import { supabase } from "@/lib/supabase";
import {
    AttendanceWithUser,
    MatchWithAttendances
} from "@/types/database";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./useAuth";

export function useMatches(groupId?: string) {
  const { user } = useAuth();
  const [matches, setMatches] = useState<MatchWithAttendances[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMatches = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      let query = supabase
        .from("matches")
        .select(
          `
          *,
          group:groups (*),
          attendances (
            *,
            user:users (*)
          )
        `,
        )
        .order("scheduled_date", { ascending: true });

      if (groupId) {
        query = query.eq("group_id", groupId);
      }

      const { data, error } = await query;

      if (error) throw error;
      setMatches((data as MatchWithAttendances[]) || []);
    } catch (error) {
      console.error("Error fetching matches:", error);
    } finally {
      setLoading(false);
    }
  }, [user, groupId]);

  useEffect(() => {
    if (user) {
      fetchMatches();
    }
  }, [user, groupId, fetchMatches]);

  // Subscribe to realtime updates
  useEffect(() => {
    if (!groupId) return;

    const channel = supabase
      .channel(`matches-${groupId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "attendances",
        },
        () => {
          fetchMatches();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [groupId, fetchMatches]);

  const createMatch = async (
    groupId: string,
    scheduledDate: Date,
    location?: string,
    notes?: string,
  ) => {
    if (!user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("matches")
      .insert({
        group_id: groupId,
        scheduled_date: scheduledDate.toISOString(),
        location,
        notes,
        created_by: user.id,
      })
      .select()
      .single();

    if (error) throw error;

    await fetchMatches();
    return data;
  };

  return {
    matches,
    loading,
    createMatch,
    refetch: fetchMatches,
  };
}

export function useMatch(matchId: string) {
  const { user } = useAuth();
  const [match, setMatch] = useState<MatchWithAttendances | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMatch = useCallback(async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("matches")
        .select(
          `
          *,
          group:groups (*),
          attendances (
            *,
            user:users (*)
          )
        `,
        )
        .eq("id", matchId)
        .single();

      if (error) throw error;

      // Sort attendances by confirmed_at
      if (data?.attendances) {
        data.attendances.sort(
          (a: AttendanceWithUser, b: AttendanceWithUser) =>
            new Date(a.confirmed_at).getTime() -
            new Date(b.confirmed_at).getTime(),
        );
      }

      setMatch(data as MatchWithAttendances);
    } catch (error) {
      console.error("Error fetching match:", error);
    } finally {
      setLoading(false);
    }
  }, [matchId]);

  useEffect(() => {
    fetchMatch();
  }, [matchId, fetchMatch]);

  // Subscribe to realtime updates
  useEffect(() => {
    const channel = supabase
      .channel(`match-${matchId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "attendances",
          filter: `match_id=eq.${matchId}`,
        },
        () => {
          fetchMatch();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [matchId, fetchMatch]);

  const confirmAttendance = async () => {
    if (!user || !match)
      throw new Error("Not authenticated or match not loaded");

    // Check current attendance
    const existingAttendance = match.attendances.find(
      (a) => a.user_id === user.id,
    );

    if (existingAttendance) {
      // Update existing
      const { error } = await supabase
        .from("attendances")
        .update({
          status: "confirmed",
          confirmed_at: new Date().toISOString(),
        })
        .eq("id", existingAttendance.id);

      if (error) throw error;
    } else {
      // Create new attendance
      const { error } = await supabase.from("attendances").insert({
        match_id: matchId,
        user_id: user.id,
        status: "confirmed",
        confirmed_at: new Date().toISOString(),
      });

      if (error) throw error;
    }

    await fetchMatch();
  };

  const cancelAttendance = async () => {
    if (!user || !match)
      throw new Error("Not authenticated or match not loaded");

    const { error } = await supabase
      .from("attendances")
      .delete()
      .eq("match_id", matchId)
      .eq("user_id", user.id);

    if (error) throw error;

    await fetchMatch();
  };

  const getMyAttendance = () => {
    if (!user || !match) return null;
    return match.attendances.find((a) => a.user_id === user.id);
  };

  const getConfirmedPlayers = (): AttendanceWithUser[] => {
    if (!match) return [];
    return match.attendances
      .filter((a) => a.status === "confirmed")
      .sort(
        (a, b) =>
          new Date(a.confirmed_at).getTime() -
          new Date(b.confirmed_at).getTime(),
      );
  };

  return {
    match,
    loading,
    confirmAttendance,
    cancelAttendance,
    getMyAttendance,
    getConfirmedPlayers,
    refetch: fetchMatch,
  };
}
