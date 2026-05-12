import { supabase } from "@/lib/supabase";
import { GroupWithMembers } from "@/types/database";
import { useEffect, useState } from "react";
import { useAuth } from "./useAuth";

export function useGroups() {
  const { user } = useAuth();
  const [groups, setGroups] = useState<GroupWithMembers[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchGroups();
    }
  }, [user]);

  const fetchGroups = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("group_members")
        .select(
          `
          group_id,
          role,
          groups (
            id,
            name,
            code,
            max_players,
            created_by,
            created_at
          )
        `,
        )
        .eq("user_id", user.id);

      if (error) throw error;

      // Fetch full group data with all members
      const groupIds = data?.map((d) => d.group_id) || [];

      if (groupIds.length > 0) {
        const { data: fullGroups, error: groupsError } = await supabase
          .from("groups")
          .select(
            `
            *,
            members:group_members (
              *,
              user:users (*)
            )
          `,
          )
          .in("id", groupIds);

        if (groupsError) throw groupsError;
        setGroups((fullGroups as GroupWithMembers[]) || []);
      } else {
        setGroups([]);
      }
    } catch (error) {
      console.error("Error fetching groups:", error);
    } finally {
      setLoading(false);
    }
  };

  const createGroup = async (name: string, maxPlayers: number = 5) => {
    if (!user) throw new Error("Not authenticated");

    const code = generateCode();

    const { data: group, error: groupError } = await supabase
      .from("groups")
      .insert({
        name,
        code,
        max_players: maxPlayers,
        created_by: user.id,
      })
      .select()
      .single();

    if (groupError) throw groupError;

    // Add creator as admin
    const { error: memberError } = await supabase.from("group_members").insert({
      group_id: group.id,
      user_id: user.id,
      role: "admin",
    });

    if (memberError) throw memberError;

    await fetchGroups();
    return group;
  };

  const joinGroup = async (code: string) => {
    if (!user) throw new Error("Not authenticated");

    const { data: group, error: groupError } = await supabase
      .from("groups")
      .select("*")
      .eq("code", code.toUpperCase())
      .single();

    if (groupError) throw new Error("Grupo no encontrado");

    // Check if already a member
    const { data: existing } = await supabase
      .from("group_members")
      .select("id")
      .eq("group_id", group.id)
      .eq("user_id", user.id)
      .single();

    if (existing) throw new Error("Ya eres miembro de este grupo");

    const { error: memberError } = await supabase.from("group_members").insert({
      group_id: group.id,
      user_id: user.id,
      role: "player",
    });

    if (memberError) throw memberError;

    await fetchGroups();
    return group;
  };

  const getUserRole = (groupId: string): "player" | "admin" | null => {
    const group = groups.find((g) => g.id === groupId);
    const member = group?.members.find((m) => m.user_id === user?.id);
    return member?.role || null;
  };

  return {
    groups,
    loading,
    createGroup,
    joinGroup,
    getUserRole,
    refetch: fetchGroups,
  };
}

function generateCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}
